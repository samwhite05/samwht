import {
  addDaysISO,
  formatDecimalHours,
  formatMinutes,
  fromLondonLocal,
  toLondonISODate,
} from './dates';
import { amountForMinutes } from './money';

export const STORAGE_KEY = 'samwht.timesheet.v1';
export const MONEY_KEY = 'samwht.timesheet.showMoney';

export type Settings = {
  name: string;
  email: string;
  phone: string;
  address: string;
  tradingAs: string;
  legalStatus: string;
  website: string;
  vatNumber: string;
  vatPercent: number;
  paymentDetails: string;
  bankTransferLabel: string;
  bankBeneficiary: string;
  bankSortCode: string;
  bankAccountNumber: string;
  bankName: string;
  bankAddress: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  defaultCurrency: string;
};

export type Project = {
  id: string;
  name: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  clientCompanyNumber: string;
  hourlyRatePence: number;
  currency: string;
  notes: string;
  archivedAt: string | null;
  createdAt: string;
};

export type Entry = {
  id: string;
  projectId: string;
  description: string;
  startedAt: string;
  endedAt: string | null;
};

export type InvoiceLine = {
  id: string;
  entryId: string | null;
  date?: string;
  description: string;
  minutes: number;
  ratePence: number;
  amountPence: number;
};

export type Invoice = {
  id: string;
  projectId: string;
  number: string;
  issuedOn: string;
  dueOn: string;
  notes: string;
  vatPercent: number;
  lines: InvoiceLine[];
  createdAt: string;
};

export type TimesheetStore = {
  version: 1;
  settings: Settings;
  projects: Project[];
  entries: Entry[];
  invoices: Invoice[];
};

export const defaultSettings: Settings = {
  name: 'Samuel White',
  email: 'hello@samwht.co',
  phone: '',
  address: '20 Essex Road\nLongfield\nKent DA3 7QL\nUnited Kingdom',
  tradingAs: 'SW Inc',
  legalStatus: 'sole trader',
  website: 'samwht.co',
  vatNumber: '',
  vatPercent: 0,
  paymentDetails: '',
  bankTransferLabel: 'GBP bank transfer',
  bankBeneficiary: 'Samuel White',
  bankSortCode: '04-00-75',
  bankAccountNumber: '39960862',
  bankName: 'Revolut Ltd',
  bankAddress: '30 South Colonnade, London\nE14 5HX',
  invoicePrefix: 'SW',
  nextInvoiceNumber: 1,
  defaultCurrency: 'GBP',
};

export function emptyStore(): TimesheetStore {
  return {
    version: 1,
    settings: { ...defaultSettings },
    projects: [],
    entries: [],
    invoices: [],
  };
}

export function loadStore(): TimesheetStore {
  if (typeof window === 'undefined') return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as TimesheetStore;
    if (parsed?.version !== 1 || !parsed.settings || !Array.isArray(parsed.projects)) {
      return emptyStore();
    }
    return {
      version: 1,
      settings: { ...defaultSettings, ...parsed.settings },
      projects: normalizeProjects(parsed.projects ?? []),
      entries: parsed.entries ?? [],
      invoices: parsed.invoices ?? [],
    };
  } catch {
    return emptyStore();
  }
}

export function saveStore(store: TimesheetStore) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function entryMinutes(entry: Entry, now = Date.now()) {
  const start = new Date(entry.startedAt).getTime();
  const end = entry.endedAt ? new Date(entry.endedAt).getTime() : now;
  return Math.max(0, Math.round((end - start) / 60_000));
}

export function unbilledEntries(store: TimesheetStore, projectId: string) {
  const billed = billedEntryIds(store);
  return store.entries
    .filter(
      (entry) =>
        entry.projectId === projectId &&
        entry.endedAt &&
        !billed.has(entry.id),
    )
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
}

export function billedEntryIds(store: TimesheetStore) {
  const ids = new Set<string>();
  for (const invoice of store.invoices) {
    for (const line of invoice.lines) {
      if (line.entryId) ids.add(line.entryId);
    }
  }
  return ids;
}

export function runningEntry(store: TimesheetStore) {
  return store.entries.find((entry) => !entry.endedAt) ?? null;
}

export function activeProjects(store: TimesheetStore) {
  return store.projects
    .filter((project) => !project.archivedAt)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function projectById(store: TimesheetStore, id: string) {
  return store.projects.find((project) => project.id === id);
}

export function invoiceTotals(invoice: Invoice) {
  const net = invoice.lines.reduce((sum, line) => sum + line.amountPence, 0);
  const vat = Math.round(net * (invoice.vatPercent / 100));
  return { net, vat, gross: net + vat, minutes: invoice.lines.reduce((sum, line) => sum + line.minutes, 0) };
}

export function stopRunning(store: TimesheetStore, endedAt = new Date().toISOString()): TimesheetStore {
  return {
    ...store,
    entries: store.entries.map((entry) =>
      entry.endedAt ? entry : { ...entry, endedAt },
    ),
  };
}

export function startTimer(
  store: TimesheetStore,
  projectId: string,
  description: string,
): TimesheetStore {
  const stopped = stopRunning(store);
  const entry: Entry = {
    id: crypto.randomUUID(),
    projectId,
    description: description.trim(),
    startedAt: new Date().toISOString(),
    endedAt: null,
  };
  return { ...stopped, entries: [entry, ...stopped.entries] };
}

export function upsertProject(
  store: TimesheetStore,
  input: Omit<Project, 'createdAt' | 'archivedAt'> & { createdAt?: string; archivedAt?: string | null },
): TimesheetStore {
  const existing = store.projects.find((project) => project.id === input.id);
  const project: Project = {
    id: input.id,
    name: input.name.trim(),
    clientName: input.clientName.trim(),
    clientEmail: input.clientEmail.trim(),
    clientAddress: input.clientAddress.trim(),
    clientCompanyNumber: (input.clientCompanyNumber ?? existing?.clientCompanyNumber ?? '').trim(),
    hourlyRatePence: Math.max(0, input.hourlyRatePence),
    currency: input.currency || store.settings.defaultCurrency,
    notes: input.notes.trim(),
    archivedAt: input.archivedAt ?? existing?.archivedAt ?? null,
    createdAt: existing?.createdAt ?? input.createdAt ?? new Date().toISOString(),
  };
  return {
    ...store,
    projects: existing
      ? store.projects.map((item) => (item.id === project.id ? project : item))
      : [project, ...store.projects],
  };
}

export function setProjectArchived(store: TimesheetStore, id: string, archived: boolean): TimesheetStore {
  return {
    ...store,
    projects: store.projects.map((project) =>
      project.id === id
        ? { ...project, archivedAt: archived ? new Date().toISOString() : null }
        : project,
    ),
  };
}

export function saveEntry(
  store: TimesheetStore,
  input: {
    id?: string;
    projectId: string;
    description: string;
    date: string;
    startTime: string;
    endTime?: string;
    hours?: number;
  },
): TimesheetStore {
  const start = fromLondonLocal(input.date, input.startTime || '09:00');
  let end: Date;
  if (input.hours && input.hours > 0) {
    end = new Date(start.getTime() + input.hours * 60 * 60 * 1000);
  } else if (input.endTime) {
    end = fromLondonLocal(input.date, input.endTime);
    if (end.getTime() <= start.getTime()) {
      end = fromLondonLocal(addDaysISO(input.date, 1), input.endTime);
    }
  } else {
    end = new Date(start.getTime() + 60 * 60 * 1000);
  }

  const entry: Entry = {
    id: input.id ?? crypto.randomUUID(),
    projectId: input.projectId,
    description: input.description.trim(),
    startedAt: start.toISOString(),
    endedAt: end.toISOString(),
  };

  return {
    ...store,
    entries: input.id
      ? store.entries.map((item) => (item.id === entry.id ? entry : item))
      : [entry, ...store.entries],
  };
}

export function deleteEntry(store: TimesheetStore, id: string): TimesheetStore {
  return { ...store, entries: store.entries.filter((entry) => entry.id !== id) };
}

export function updateSettings(store: TimesheetStore, settings: Settings): TimesheetStore {
  return { ...store, settings };
}

export function createInvoice(
  store: TimesheetStore,
  input: {
    projectId: string;
    entryIds: string[];
    issuedOn: string;
    dueOn: string;
    notes: string;
  },
): { store: TimesheetStore; invoice: Invoice } | null {
  const project = projectById(store, input.projectId);
  if (!project) return null;
  const selected = store.entries.filter(
    (entry) => input.entryIds.includes(entry.id) && entry.projectId === project.id && entry.endedAt,
  );
  if (selected.length === 0) return null;

  const lines: InvoiceLine[] = selected
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .map((entry) => {
      const minutes = entryMinutes(entry);
      return {
        id: crypto.randomUUID(),
        entryId: entry.id,
        date: toLondonISODate(new Date(entry.startedAt)),
        description: entry.description.trim() || project.name,
        minutes,
        ratePence: project.hourlyRatePence,
        amountPence: amountForMinutes(minutes, project.hourlyRatePence),
      };
    });

  const invoice: Invoice = {
    id: crypto.randomUUID(),
    projectId: project.id,
    number: `${store.settings.invoicePrefix}-${input.issuedOn.slice(0, 4)}-${String(store.settings.nextInvoiceNumber).padStart(3, '0')}`,
    issuedOn: input.issuedOn,
    dueOn: input.dueOn,
    notes: input.notes.trim(),
    vatPercent: store.settings.vatPercent,
    lines,
    createdAt: new Date().toISOString(),
  };

  return {
    invoice,
    store: {
      ...store,
      settings: {
        ...store.settings,
        nextInvoiceNumber: store.settings.nextInvoiceNumber + 1,
      },
      invoices: [invoice, ...store.invoices],
    },
  };
}

export function deleteInvoice(store: TimesheetStore, id: string): TimesheetStore {
  return { ...store, invoices: store.invoices.filter((invoice) => invoice.id !== id) };
}

export function entriesForCsv(store: TimesheetStore, projectId: string, showMoney: boolean) {
  const project = projectById(store, projectId);
  if (!project) return '';
  const billed = billedEntryIds(store);
  const rows = store.entries
    .filter((entry) => entry.projectId === projectId && entry.endedAt)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .map((entry) => {
      const minutes = entryMinutes(entry);
      const date = toLondonISODate(new Date(entry.startedAt));
      const base = [
        csv(project.name),
        csv(project.clientName),
        csv(date),
        csv(entry.description),
        csv(formatDecimalHours(minutes)),
        csv(formatMinutes(minutes)),
        billed.has(entry.id) ? 'Billed' : 'Unbilled',
      ];
      if (showMoney) {
        base.push(
          csv((project.hourlyRatePence / 100).toFixed(2)),
          csv((amountForMinutes(minutes, project.hourlyRatePence) / 100).toFixed(2)),
          csv(project.currency),
        );
      }
      return base.join(',');
    });

  const header = showMoney
    ? 'Project,Client,Date,Description,Hours,Duration,Status,Rate,Amount,Currency'
    : 'Project,Client,Date,Description,Hours,Duration,Status';

  return [header, ...rows].join('\n');
}

function normalizeProjects(projects: Project[]): Project[] {
  return projects.map((project) => ({
    ...project,
    clientCompanyNumber: project.clientCompanyNumber ?? '',
  }));
}

function csv(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function parseImportedStore(raw: string): TimesheetStore | null {
  try {
    const parsed = JSON.parse(raw) as TimesheetStore;
    if (parsed?.version !== 1 || !parsed.settings || !Array.isArray(parsed.projects)) return null;
    return {
      version: 1,
      settings: { ...defaultSettings, ...parsed.settings },
      projects: normalizeProjects(parsed.projects ?? []),
      entries: parsed.entries ?? [],
      invoices: parsed.invoices ?? [],
    };
  } catch {
    return null;
  }
}
