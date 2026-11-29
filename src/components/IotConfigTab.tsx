import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  FileSpreadsheet,
  Network,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { downloadTextFile } from '../data/boqAndProcessData';
import {
  DEFAULT_MODBUS_REGISTERS,
  DEFAULT_MODBUS_TCP_CONFIG,
  ModbusDataType,
  ModbusRegisterArea,
  ModbusRegisterRow,
  ModbusTcpConfig,
  ModbusWordOrder,
} from '../data/kamanHmiConfigData';
import { PROJECT_INFO, ThemeMode } from '../data/wwtpData';

interface IotConfigTabProps {
  theme: ThemeMode;
  onOpenHmiDrawing?: () => void;
}

type IotSubView = 'network' | 'registers';

const STORAGE_KEY_NET = 'wwtp_iot_modbus_tcp_v1';
const STORAGE_KEY_REGS = 'wwtp_iot_kaman_registers_v1';

const IPV4_REGEX =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

function isValidIpv4(ip: string): boolean {
  return IPV4_REGEX.test(ip.trim());
}

function ipPrefix3(ip: string): string {
  const parts = ip.trim().split('.');
  return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}` : '';
}

function registerWordWidth(dt: ModbusDataType): number {
  return dt === 'REAL32' || dt === 'DWORD32' ? 2 : 1;
}

function formatModbusAddressDisplay(area: ModbusRegisterArea, address: number, dt: ModbusDataType): string {
  const width = registerWordWidth(dt);
  const pad = area === '0x' || area === '1x' ? String(address).padStart(5, '0') : String(address);
  if (width === 2) {
    return `${pad}–${address + 1}`;
  }
  return pad;
}

export const IotConfigTab: React.FC<IotConfigTabProps> = ({ theme, onOpenHmiDrawing }) => {
  const isDark = theme === 'dark-studio';
  const [subView, setSubView] = useState<IotSubView>('network');
  const [areaFilter, setAreaFilter] = useState<'ALL' | ModbusRegisterArea>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; lines: string[] } | null>(null);

  const [netConfig, setNetConfig] = useState<ModbusTcpConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_NET);
      if (raw) {
        return { ...DEFAULT_MODBUS_TCP_CONFIG, ...(JSON.parse(raw) as Partial<ModbusTcpConfig>) };
      }
    } catch {
      // ignore storage read error
    }
    return { ...DEFAULT_MODBUS_TCP_CONFIG };
  });

  const [registers, setRegisters] = useState<ModbusRegisterRow[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_REGS);
      if (raw) {
        const parsed = JSON.parse(raw) as ModbusRegisterRow[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage read error
    }
    return DEFAULT_MODBUS_REGISTERS.map((r) => ({ ...r }));
  });

  // Auto-persist edits locally so settings survive page reload
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_NET, JSON.stringify(netConfig));
    } catch {
      // ignore quota error
    }
  }, [netConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_REGS, JSON.stringify(registers));
    } catch {
      // ignore quota error
    }
  }, [registers]);

  // Network validation checks
  const netValidation = useMemo(() => {
    const errors: string[] = [];
    if (!isValidIpv4(netConfig.plcIp)) errors.push('IP PLC S7-1200 không hợp lệ');
    if (!isValidIpv4(netConfig.hmiIp)) errors.push('IP HMI Kaman KIH-G070-W không hợp lệ');
    if (!isValidIpv4(netConfig.subnetMask)) errors.push('Subnet Mask không hợp lệ');
    if (isValidIpv4(netConfig.plcIp) && isValidIpv4(netConfig.hmiIp)) {
      if (netConfig.plcIp.trim() === netConfig.hmiIp.trim()) {
        errors.push('IP PLC và IP HMI đang trùng nhau');
      } else if (ipPrefix3(netConfig.plcIp) !== ipPrefix3(netConfig.hmiIp)) {
        errors.push('IP PLC và IP HMI không cùng lớp mạng con');
      }
    }
    if (netConfig.modbusPort < 1 || netConfig.modbusPort > 65535) {
      errors.push('Cổng Modbus TCP phải nằm trong dải 1–65535');
    }
    if (netConfig.unitId < 1 || netConfig.unitId > 247) {
      errors.push('Modbus Unit ID phải nằm trong dải 1–247');
    }
    return errors;
  }, [netConfig]);

  // Register address overlap / duplicate detection (accounts for 32-bit 2-word tags)
  const conflictingIds = useMemo(() => {
    const conflicts = new Set<string>();
    const occupied = new Map<string, string[]>(); // `${area}:${addr}` -> rowIds[]
    for (const row of registers) {
      const span = registerWordWidth(row.dataType);
      for (let offset = 0; offset < span; offset++) {
        const key = `${row.area}:${row.address + offset}`;
        const list = occupied.get(key) ?? [];
        list.push(row.id);
        occupied.set(key, list);
      }
    }
    for (const ids of occupied.values()) {
      if (ids.length > 1) {
        for (const id of ids) conflicts.add(id);
      }
    }
    return conflicts;
  }, [registers]);

  const filteredRegisters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registers.filter((r) => {
      if (areaFilter !== 'ALL' && r.area !== areaFilter) return false;
      if (!q) return true;
      return (
        String(r.address).includes(q) ||
        r.tagName.toLowerCase().includes(q) ||
        r.plcAddress.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [registers, areaFilter, searchQuery]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 2600);
  };

  const handleSaveManual = () => {
    try {
      localStorage.setItem(STORAGE_KEY_NET, JSON.stringify(netConfig));
      localStorage.setItem(STORAGE_KEY_REGS, JSON.stringify(registers));
      notify('Đã lưu cấu hình Modbus TCP & bảng thanh ghi HMI');
    } catch {
      notify('Không thể lưu vào trình duyệt');
    }
  };

  const handleResetDefaults = () => {
    setNetConfig({ ...DEFAULT_MODBUS_TCP_CONFIG });
    setRegisters(DEFAULT_MODBUS_REGISTERS.map((r) => ({ ...r })));
    setTestResult(null);
    notify('Đã khôi phục cấu hình chuẩn S7-1200 (502) & Kaman KIH-G070-W');
  };

  const handleVerifyConnectivity = () => {
    const ok = netValidation.length === 0 && conflictingIds.size === 0;
    const lines = [
      `PLC S7-1200 (MB_SERVER): ${netConfig.plcIp}:${netConfig.modbusPort} · Unit ID ${netConfig.unitId} · ${netConfig.mbHoldRegDb}`,
      `HMI Kaman KIH-G070-W (Master): ${netConfig.hmiIp} → Poll ${netConfig.pollIntervalMs} ms · Word Order ${netConfig.wordOrder}`,
      netValidation.length === 0
        ? 'Kiểm tra lớp mạng & cổng TCP: Hợp lệ (cùng Subnet, không trùng IP).'
        : `Lỗi mạng: ${netValidation.join('; ')}.`,
      conflictingIds.size === 0
        ? `Kiểm tra ${registers.length} thanh ghi Modbus: Không phát hiện trùng/chồng lấn địa chỉ.`
        : `Cảnh báo: Có ${conflictingIds.size} dòng thanh ghi bị trùng hoặc chồng lấn vùng nhớ 32-bit.`,
    ];
    setTestResult({ ok, lines });
  };

  const handleAddRegister = () => {
    const holdingAddrs = registers
      .filter((r) => r.area === '4x')
      .map((r) => r.address + (registerWordWidth(r.dataType) - 1));
    const nextAddr = holdingAddrs.length > 0 ? Math.max(...holdingAddrs) + 1 : 40001;
    const newRow: ModbusRegisterRow = {
      id: `reg-${Date.now()}`,
      area: '4x',
      address: nextAddr,
      tagName: `Tag_New_${nextAddr}`,
      plcAddress: `DB14.DBW${Math.max(0, (nextAddr - 40001) * 2)}`,
      dataType: 'INT16',
      access: 'R',
      scaleUnit: '1:1',
      hmiScreen: 'SCR-01',
      description: 'Thanh ghi mở rộng giám sát / điều khiển qua Modbus TCP',
    };
    setRegisters((prev) => [...prev, newRow]);
    setAreaFilter('ALL');
    setSubView('registers');
    notify(`Đã thêm thanh ghi 4x:${nextAddr}`);
  };

  const handleUpdateRegister = <K extends keyof ModbusRegisterRow>(
    id: string,
    field: K,
    value: ModbusRegisterRow[K]
  ) => {
    setRegisters((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const handleDeleteRegister = (id: string) => {
    setRegisters((prev) => prev.filter((r) => r.id !== id));
  };

  const handleExportRegistersCsv = () => {
    const headers = [
      'Vung',
      'Dia chi Modbus',
      'Ten Tag HMI',
      'Dia chi PLC S7-1200',
      'Kieu du lieu',
      'Quyen',
      'Quy doi / Don vi',
      'Man hinh HMI',
      'Mo ta chuc nang',
    ];
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = registers.map((r) =>
      [
        r.area,
        formatModbusAddressDisplay(r.area, r.address, r.dataType),
        r.tagName,
        r.plcAddress,
        r.dataType,
        r.access,
        r.scaleUnit,
        r.hmiScreen,
        r.description,
      ]
        .map(esc)
        .join(',')
    );
    const csv = `\uFEFF${headers.map(esc).join(',')}\n${rows.join('\n')}`;
    downloadTextFile(
      csv,
      `BangThanhGhi_ModbusTCP_Kaman_S71200_${PROJECT_INFO.drawingCode}.csv`,
      'text/csv;charset=utf-8;'
    );
    notify('Đã xuất bảng thanh ghi Modbus TCP (.csv)');
  };

  const handleExportJson = () => {
    const payload = {
      projectCode: PROJECT_INFO.drawingCode,
      exportedAt: new Date().toISOString(),
      modbusTcpNetwork: netConfig,
      registerMapping: registers,
    };
    downloadTextFile(
      JSON.stringify(payload, null, 2),
      `CauHinh_IoT_ModbusTCP_Kaman_S71200_${PROJECT_INFO.drawingCode}.json`,
      'application/json;charset=utf-8;'
    );
    notify('Đã xuất file cấu hình IoT (.json)');
  };

  const cardCls = isDark
    ? 'border-slate-700 bg-slate-900/75 text-slate-100'
    : 'border-slate-200 bg-slate-50/90 text-slate-900';

  const inputCls = isDark
    ? 'w-full px-2 py-1 text-xs font-mono tabular-nums rounded border border-slate-700 bg-slate-950 text-slate-100 focus:outline-none focus:border-sky-500'
    : 'w-full px-2 py-1 text-xs font-mono tabular-nums rounded border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-sky-600';

  const subSurfaceCls = isDark
    ? 'bg-slate-800/90 border-slate-700'
    : 'bg-slate-100 border-slate-200';

  const hasIssues = netValidation.length > 0 || conflictingIds.size > 0;

  return (
    <div className="flex flex-col gap-2.5 max-h-[54vh] overflow-y-auto tech-scroll pr-0.5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className={`flex items-center gap-0.5 p-0.5 rounded border ${subSurfaceCls}`}>
            <button
              type="button"
              onClick={() => setSubView('network')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                subView === 'network'
                  ? 'bg-sky-600 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>IP &amp; Modbus TCP (S7-1200)</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('registers')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                subView === 'registers'
                  ? 'bg-sky-600 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Bảng thanh ghi Kaman ({registers.length})</span>
            </button>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${
              hasIssues
                ? isDark
                  ? 'border-amber-600/70 bg-amber-950/50 text-amber-200'
                  : 'border-amber-400 bg-amber-50 text-amber-800'
                : isDark
                  ? 'border-emerald-700/70 bg-emerald-950/40 text-emerald-300'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            }`}
          >
            {hasIssues ? (
              <>
                <AlertTriangle className="w-3 h-3 shrink-0" />
                <span>
                  {netValidation.length > 0
                    ? `${netValidation.length} lỗi mạng`
                    : `${conflictingIds.size} thanh ghi trùng`}
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span className="font-mono tabular-nums">
                  {netConfig.plcIp}:{netConfig.modbusPort} ↔ {netConfig.hmiIp}
                </span>
              </>
            )}
          </span>

          {statusMsg && (
            <span className="text-[11px] font-medium text-sky-600 dark:text-sky-400">
              {statusMsg}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {onOpenHmiDrawing && (
            <button
              type="button"
              onClick={onOpenHmiDrawing}
              className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                isDark
                  ? 'border-slate-700 bg-slate-800 text-sky-300 hover:border-sky-500'
                  : 'border-slate-300 bg-slate-50 text-sky-700 hover:border-sky-600'
              }`}
            >
              Sơ đồ HMI-04
            </button>
          )}
          <button
            type="button"
            onClick={handleVerifyConnectivity}
            className="px-2.5 py-1 text-xs font-semibold rounded bg-sky-600 hover:bg-sky-700 text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            Kiểm tra cấu hình
          </button>
          <button
            type="button"
            onClick={handleSaveManual}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
              isDark
                ? 'border-emerald-700/70 bg-emerald-950/40 text-emerald-300 hover:border-emerald-500'
                : 'border-emerald-400 bg-emerald-50 text-emerald-800 hover:border-emerald-600'
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu</span>
          </button>
          <button
            type="button"
            onClick={handleExportRegistersCsv}
            title="Xuất bảng thanh ghi Modbus TCP sang Excel (.csv)"
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-sky-500'
                : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-600'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            title="Xuất toàn bộ cấu hình mạng & thanh ghi IoT (.json)"
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-sky-500'
                : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-600'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            title="Khôi phục thông số mặc định dự án"
            className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-300 hover:text-white'
                : 'border-slate-300 bg-slate-50 text-slate-600 hover:text-slate-900'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Mặc định</span>
          </button>
        </div>
      </div>

      {/* Diagnostic Readout Banner */}
      {testResult && (
        <div
          className={`px-3 py-2 rounded-md border text-[11px] space-y-0.5 ${
            testResult.ok
              ? isDark
                ? 'border-emerald-700/70 bg-emerald-950/35 text-emerald-200'
                : 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : isDark
                ? 'border-amber-600/70 bg-amber-950/40 text-amber-200'
                : 'border-amber-400 bg-amber-50 text-amber-900'
          }`}
        >
          {testResult.lines.map((line, i) => (
            <div key={i} className="font-mono leading-snug">
              {i === 0 ? '▸ ' : '  '}
              {line}
            </div>
          ))}
        </div>
      )}

      {/* Sub-view 1: Network & Modbus TCP Setup */}
      {subView === 'network' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Card A: PLC S7-1200 Modbus TCP Server */}
          <div className={`p-3 rounded-md border space-y-2.5 ${cardCls}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                1. PLC Siemens S7-1200 (Modbus TCP Server · MB_SERVER)
              </div>
              <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                CPU 1214C + SM1223
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                Địa chỉ IP PLC
                <input
                  type="text"
                  value={netConfig.plcIp}
                  onChange={(e) => setNetConfig((prev) => ({ ...prev, plcIp: e.target.value }))}
                  className={`mt-0.5 ${inputCls} ${
                    !isValidIpv4(netConfig.plcIp) ? 'border-red-500!' : ''
                  }`}
                />
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                Subnet Mask
                <input
                  type="text"
                  value={netConfig.subnetMask}
                  onChange={(e) => setNetConfig((prev) => ({ ...prev, subnetMask: e.target.value }))}
                  className={`mt-0.5 ${inputCls} ${
                    !isValidIpv4(netConfig.subnetMask) ? 'border-red-500!' : ''
                  }`}
                />
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                Default Gateway
                <input
                  type="text"
                  value={netConfig.gateway}
                  onChange={(e) => setNetConfig((prev) => ({ ...prev, gateway: e.target.value }))}
                  className={`mt-0.5 ${inputCls}`}
                />
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                Cổng Modbus TCP
                <input
                  type="number"
                  min={1}
                  max={65535}
                  value={netConfig.modbusPort}
                  onChange={(e) =>
                    setNetConfig((prev) => ({
                      ...prev,
                      modbusPort: Math.max(1, Math.min(65535, Number(e.target.value) || 502)),
                    }))
                  }
                  className={`mt-0.5 ${inputCls}`}
                />
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                Unit ID (MB_Unit_ID)
                <input
                  type="number"
                  min={1}
                  max={247}
                  value={netConfig.unitId}
                  onChange={(e) =>
                    setNetConfig((prev) => ({
                      ...prev,
                      unitId: Math.max(1, Math.min(247, Number(e.target.value) || 1)),
                    }))
                  }
                  className={`mt-0.5 ${inputCls}`}
                />
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                TCON ID (MB_SERVER)
                <div className="mt-0.5 flex items-center gap-1">
                  <input
                    type="number"
                    min={1}
                    max={64}
                    value={netConfig.mbServerConnId}
                    onChange={(e) =>
                      setNetConfig((prev) => ({
                        ...prev,
                        mbServerConnId: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className={inputCls}
                    title="TCON_IP_v4 Connection ID cho khối MB_SERVER"
                  />
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    :{netConfig.modbusPort}
                  </span>
                </div>
              </label>
            </div>

            <label className="block text-[11px] text-slate-500 dark:text-slate-400">
              Vùng nhớ Holding Register trên TIA Portal (bỏ Optimized Block Access)
              <input
                type="text"
                value={netConfig.mbHoldRegDb}
                onChange={(e) => setNetConfig((prev) => ({ ...prev, mbHoldRegDb: e.target.value }))}
                className={`mt-0.5 ${inputCls}`}
              />
            </label>
          </div>

          {/* Card B: HMI Kaman KIH-G070-W Client & EdgeAccess2 */}
          <div className={`p-3 rounded-md border space-y-2.5 ${cardCls}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                2. IoT HMI Kaman KIH-G070-W (Modbus TCP Master)
              </div>
              <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                Kaman Designer 2
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                IP LAN HMI (RJ45)
                <input
                  type="text"
                  value={netConfig.hmiIp}
                  onChange={(e) => setNetConfig((prev) => ({ ...prev, hmiIp: e.target.value }))}
                  className={`mt-0.5 ${inputCls} ${
                    !isValidIpv4(netConfig.hmiIp) ? 'border-red-500!' : ''
                  }`}
                />
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                Chu kỳ Poll (ms)
                <input
                  type="number"
                  min={50}
                  max={5000}
                  step={50}
                  value={netConfig.pollIntervalMs}
                  onChange={(e) =>
                    setNetConfig((prev) => ({
                      ...prev,
                      pollIntervalMs: Math.max(50, Number(e.target.value) || 300),
                    }))
                  }
                  className={`mt-0.5 ${inputCls}`}
                />
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                Timeout (ms)
                <input
                  type="number"
                  min={500}
                  max={10000}
                  step={250}
                  value={netConfig.timeoutMs}
                  onChange={(e) =>
                    setNetConfig((prev) => ({
                      ...prev,
                      timeoutMs: Math.max(500, Number(e.target.value) || 3000),
                    }))
                  }
                  className={`mt-0.5 ${inputCls}`}
                />
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400">
                Thứ tự Word (32-bit)
                <select
                  value={netConfig.wordOrder}
                  onChange={(e) =>
                    setNetConfig((prev) => ({
                      ...prev,
                      wordOrder: e.target.value as ModbusWordOrder,
                    }))
                  }
                  className={`mt-0.5 ${inputCls}`}
                >
                  <option value="ABCD">ABCD (Big-Endian S7)</option>
                  <option value="CDAB">CDAB (Word-Swap)</option>
                  <option value="DCBA">DCBA (Little-Endian)</option>
                </select>
              </label>
              <label className="text-[11px] text-slate-500 dark:text-slate-400 col-span-2 sm:col-span-2">
                Wi-Fi IoT Cloud (EdgeAccess2 / M-IoT)
                <div className="mt-0.5 flex items-center gap-2">
                  <input
                    type="text"
                    value={netConfig.wifiSsid}
                    onChange={(e) => setNetConfig((prev) => ({ ...prev, wifiSsid: e.target.value }))}
                    className={inputCls}
                  />
                  <label className="inline-flex items-center gap-1 whitespace-nowrap cursor-pointer text-[11px]">
                    <input
                      type="checkbox"
                      checked={netConfig.edgeAccessEnabled}
                      onChange={(e) =>
                        setNetConfig((prev) => ({
                          ...prev,
                          edgeAccessEnabled: e.target.checked,
                        }))
                      }
                      className="rounded border-slate-400"
                    />
                    <span>Cloud</span>
                  </label>
                </div>
              </label>
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug pt-0.5">
              Lưu ý: PLC S7-1200 chạy khối <span className="font-mono font-semibold">MB_SERVER</span> (Port{' '}
              <span className="font-mono font-semibold">{netConfig.modbusPort}</span> · Unit ID {netConfig.unitId})
              và định dạng <span className="font-mono font-semibold">Big-Endian (ABCD)</span> trên{' '}
              <span className="font-mono">DB14</span> (đã bỏ Optimized block access).
            </div>
          </div>
        </div>
      )}

      {/* Sub-view 2: Editable Register Mapping Table */}
      {subView === 'registers' && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className={`flex items-center gap-0.5 p-0.5 rounded border ${subSurfaceCls}`}>
                {(
                  [
                    { id: 'ALL', label: 'Tất cả' },
                    { id: '4x', label: '4x Holding' },
                    { id: '3x', label: '3x Input' },
                    { id: '0x', label: '0x Coil' },
                    { id: '1x', label: '1x Discrete' },
                  ] as Array<{ id: 'ALL' | ModbusRegisterArea; label: string }>
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAreaFilter(f.id)}
                    className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                      areaFilter === f.id
                        ? 'bg-sky-600 text-white'
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm địa chỉ, Tag, DB14..."
                className={`w-44 px-2 py-1 text-xs rounded border ${
                  isDark
                    ? 'border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500'
                    : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={handleAddRegister}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm thanh ghi</span>
            </button>
          </div>

          <div
            className={`overflow-x-auto border rounded-md ${
              isDark ? 'border-slate-700' : 'border-slate-200'
            }`}
          >
            <table className="w-full min-w-[780px] text-xs text-left border-collapse">
              <thead>
                <tr
                  className={
                    isDark
                      ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                      : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                  }
                >
                  <th className="px-2 py-1.5 font-semibold w-14">Vùng</th>
                  <th className="px-2 py-1.5 font-semibold w-24">Địa chỉ Modbus</th>
                  <th className="px-2 py-1.5 font-semibold w-34">Tên Tag HMI</th>
                  <th className="px-2 py-1.5 font-semibold w-38">Địa chỉ PLC (DB)</th>
                  <th className="px-2 py-1.5 font-semibold w-24">Kiểu</th>
                  <th className="px-2 py-1.5 font-semibold w-16">Quyền</th>
                  <th className="px-2 py-1.5 font-semibold w-28">Quy đổi / ĐV</th>
                  <th className="px-2 py-1.5 font-semibold">Mô tả trên Kaman KIH-G070-W</th>
                  <th className="px-1.5 py-1.5 w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-middle">
                {filteredRegisters.map((row) => {
                  const isConflict = conflictingIds.has(row.id);
                  return (
                    <tr
                      key={row.id}
                      className={
                        isConflict
                          ? isDark
                            ? 'bg-red-950/40'
                            : 'bg-red-50'
                          : isDark
                            ? 'hover:bg-slate-800/40'
                            : 'hover:bg-slate-50'
                      }
                    >
                      <td className="px-1.5 py-1">
                        <select
                          value={row.area}
                          onChange={(e) =>
                            handleUpdateRegister(row.id, 'area', e.target.value as ModbusRegisterArea)
                          }
                          className={inputCls}
                        >
                          <option value="4x">4x</option>
                          <option value="3x">3x</option>
                          <option value="0x">0x</option>
                          <option value="1x">1x</option>
                        </select>
                      </td>
                      <td className="px-1.5 py-1">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={1}
                            max={65535}
                            value={row.address}
                            onChange={(e) =>
                              handleUpdateRegister(
                                row.id,
                                'address',
                                Math.max(1, Number(e.target.value) || 1)
                              )
                            }
                            className={`${inputCls} ${isConflict ? 'border-red-500!' : ''}`}
                          />
                          {registerWordWidth(row.dataType) === 2 && (
                            <span
                              title={`Chiếm 2 thanh ghi liên tiếp: ${row.address} & ${row.address + 1}`}
                              className="font-mono text-[10px] text-sky-600 dark:text-sky-400 shrink-0"
                            >
                              ..{(row.address + 1) % 100}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-1.5 py-1">
                        <input
                          type="text"
                          value={row.tagName}
                          onChange={(e) => handleUpdateRegister(row.id, 'tagName', e.target.value)}
                          className={inputCls}
                        />
                      </td>
                      <td className="px-1.5 py-1">
                        <input
                          type="text"
                          value={row.plcAddress}
                          onChange={(e) =>
                            handleUpdateRegister(row.id, 'plcAddress', e.target.value)
                          }
                          className={inputCls}
                        />
                      </td>
                      <td className="px-1.5 py-1">
                        <select
                          value={row.dataType}
                          onChange={(e) =>
                            handleUpdateRegister(
                              row.id,
                              'dataType',
                              e.target.value as ModbusDataType
                            )
                          }
                          className={inputCls}
                        >
                          <option value="REAL32">REAL32</option>
                          <option value="DWORD32">DWORD32</option>
                          <option value="UINT16">UINT16</option>
                          <option value="INT16">INT16</option>
                          <option value="BOOL">BOOL</option>
                        </select>
                      </td>
                      <td className="px-1.5 py-1">
                        <select
                          value={row.access}
                          onChange={(e) =>
                            handleUpdateRegister(row.id, 'access', e.target.value as 'R' | 'R/W')
                          }
                          className={inputCls}
                        >
                          <option value="R">R</option>
                          <option value="R/W">R/W</option>
                        </select>
                      </td>
                      <td className="px-1.5 py-1">
                        <input
                          type="text"
                          value={row.scaleUnit}
                          onChange={(e) => handleUpdateRegister(row.id, 'scaleUnit', e.target.value)}
                          className={inputCls}
                        />
                      </td>
                      <td className="px-1.5 py-1">
                        <input
                          type="text"
                          value={row.description}
                          onChange={(e) =>
                            handleUpdateRegister(row.id, 'description', e.target.value)
                          }
                          className={`w-full px-2 py-1 text-xs rounded border ${
                            isDark
                              ? 'border-slate-700 bg-slate-950 text-slate-100 focus:outline-none focus:border-sky-500'
                              : 'border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-sky-600'
                          }`}
                        />
                      </td>
                      <td className="px-1 py-1 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteRegister(row.id)}
                          title="Xóa dòng thanh ghi"
                          className="p-1 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
