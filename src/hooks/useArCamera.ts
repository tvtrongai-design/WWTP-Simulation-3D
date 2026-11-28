import { useCallback, useEffect, useRef, useState } from 'react';
import { ArCameraStatus, ArFacingMode } from '../types/ar';

export interface UseArCameraResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: ArCameraStatus;
  errorMessage: string | null;
  activeFacingMode: ArFacingMode;
  canSwitchCamera: boolean;
  frozenFrameUrl: string | null;
  photoBackdropUrl: string | null;
  videoDimensions: { width: number; height: number } | null;
  startCamera: (preferredFacing?: ArFacingMode) => Promise<void>;
  stopCamera: () => void;
  toggleFreezeFrame: () => boolean;
  clearFrozenFrame: () => void;
  setPhotoBackdropFromFile: (file: File) => void;
  clearPhotoBackdrop: () => void;
}

export function useArCamera(
  active: boolean,
  facingMode: ArFacingMode
): UseArCameraResult {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);
  const startSeqRef = useRef(0);

  const [status, setStatus] = useState<ArCameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeFacingMode, setActiveFacingMode] = useState<ArFacingMode>(facingMode);
  const [canSwitchCamera, setCanSwitchCamera] = useState(false);
  const [frozenFrameUrl, setFrozenFrameUrl] = useState<string | null>(null);
  const [photoBackdropUrl, setPhotoBackdropUrl] = useState<string | null>(null);
  const [videoDimensions, setVideoDimensions] = useState<{ width: number; height: number } | null>(
    null
  );

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setVideoDimensions(null);
  }, []);

  const stopCamera = useCallback(() => {
    startSeqRef.current += 1;
    stopTracks();
    setFrozenFrameUrl(null);
    setStatus('idle');
    setErrorMessage(null);
  }, [stopTracks]);

  const startCamera = useCallback(
    async (preferredFacing?: ArFacingMode) => {
      const targetFacing = preferredFacing ?? facingMode;
      const reqId = ++startSeqRef.current;

      stopTracks();
      setFrozenFrameUrl(null);
      setPhotoBackdropUrl((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return null;
      });
      setErrorMessage(null);
      setStatus('requesting');

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        if (!mountedRef.current || reqId !== startSeqRef.current) return;
        setStatus('error');
        setErrorMessage(
          'Trình duyệt hoặc môi trường hiện tại không hỗ trợ API camera trực tiếp (yêu cầu HTTPS). Bạn có thể tải ảnh chụp hiện trường để chồng lớp mô hình 3D.'
        );
        return;
      }

      const tryConstraints = async (
        constraints: MediaStreamConstraints
      ): Promise<MediaStream | null> => {
        try {
          return await navigator.mediaDevices.getUserMedia(constraints);
        } catch {
          return null;
        }
      };

      let stream: MediaStream | null = null;
      let lastError: unknown = null;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });
      } catch (err) {
        lastError = err;
        // Fallback to any available video camera (common on desktop webcams)
        stream = await tryConstraints({ audio: false, video: true });
      }

      if (!mountedRef.current || reqId !== startSeqRef.current) {
        if (stream) {
          stream.getTracks().forEach((t) => t.stop());
        }
        return;
      }

      if (!stream) {
        const errName =
          lastError && typeof lastError === 'object' && 'name' in lastError
            ? String((lastError as { name: string }).name)
            : '';
        setStatus('error');
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setErrorMessage(
            'Chưa được cấp quyền truy cập camera. Vui lòng cho phép quyền Camera trên trình duyệt rồi bấm Thử lại, hoặc tải ảnh hiện trường làm nền AR.'
          );
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setErrorMessage(
            'Không tìm thấy camera trên thiết bị này. Bạn có thể tải ảnh chụp hiện trường từ máy để chồng lớp đối chiếu mô hình 3D.'
          );
        } else {
          setErrorMessage(
            'Không thể khởi động camera thiết bị (có thể đang được ứng dụng khác sử dụng). Hãy bấm Thử lại hoặc tải ảnh hiện trường làm nền AR.'
          );
        }
        return;
      }

      streamRef.current = stream;

      // Detect actual facing mode and whether multiple video devices exist
      const videoTrack = stream.getVideoTracks()[0];
      const trackSettings = videoTrack?.getSettings?.();
      if (trackSettings?.facingMode === 'user' || trackSettings?.facingMode === 'environment') {
        setActiveFacingMode(trackSettings.facingMode);
      } else {
        setActiveFacingMode(targetFacing);
      }

      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        if (mountedRef.current && reqId === startSeqRef.current) {
          setCanSwitchCamera(videoInputs.length > 1);
        }
      } catch {
        // Ignore device enumeration issues
      }

      const videoEl = videoRef.current;
      if (videoEl) {
        videoEl.srcObject = stream;
        videoEl.setAttribute('playsinline', 'true');
        videoEl.muted = true;
        try {
          await videoEl.play();
        } catch {
          // Autoplay may resolve after loadedmetadata
        }
        if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
          setVideoDimensions({ width: videoEl.videoWidth, height: videoEl.videoHeight });
        } else {
          videoEl.onloadedmetadata = () => {
            if (!mountedRef.current || reqId !== startSeqRef.current) return;
            if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
              setVideoDimensions({ width: videoEl.videoWidth, height: videoEl.videoHeight });
            }
          };
        }
      }

      if (mountedRef.current && reqId === startSeqRef.current) {
        setStatus('active');
      }
    },
    [facingMode, stopTracks]
  );

  // Sync camera stream with active state and facingMode changes
  useEffect(() => {
    if (!active) {
      stopCamera();
      setPhotoBackdropUrl((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }
    if (photoBackdropUrl) return;
    void startCamera(facingMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, facingMode]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopTracks();
    };
  }, [stopTracks]);

  const toggleFreezeFrame = useCallback((): boolean => {
    if (frozenFrameUrl) {
      setFrozenFrameUrl(null);
      return false;
    }
    const videoEl = videoRef.current;
    if (!videoEl || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) {
      return false;
    }
    const c = document.createElement('canvas');
    c.width = videoEl.videoWidth;
    c.height = videoEl.videoHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return false;
    ctx.drawImage(videoEl, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', 0.92);
    setFrozenFrameUrl(dataUrl);
    return true;
  }, [frozenFrameUrl]);

  const clearFrozenFrame = useCallback(() => {
    setFrozenFrameUrl(null);
  }, []);

  const setPhotoBackdropFromFile = useCallback(
    (file: File) => {
      stopTracks();
      setFrozenFrameUrl(null);
      setErrorMessage(null);
      const url = URL.createObjectURL(file);
      setPhotoBackdropUrl((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return url;
      });
      setStatus('photo-backdrop');
    },
    [stopTracks]
  );

  const clearPhotoBackdrop = useCallback(() => {
    setPhotoBackdropUrl((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return null;
    });
    if (active) {
      void startCamera(facingMode);
    }
  }, [active, facingMode, startCamera]);

  return {
    videoRef,
    status,
    errorMessage,
    activeFacingMode,
    canSwitchCamera,
    frozenFrameUrl,
    photoBackdropUrl,
    videoDimensions,
    startCamera,
    stopCamera,
    toggleFreezeFrame,
    clearFrozenFrame,
    setPhotoBackdropFromFile,
    clearPhotoBackdrop,
  };
}
