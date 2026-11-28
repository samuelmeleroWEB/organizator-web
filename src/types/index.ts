export interface Task {
    id: string;
    name: string;
    durationMinutes: number;
    priority: 'alta' | 'media' | 'baja' | '';
    deadline?: string;
}

export interface Block {
    id: string;
    name: string;
    startTime: string; // "HH:MM"
    endTime: string;
}

export interface AvailableWindow {
    id: string;
    startTime: string; // "HH:MM"
    endTime: string; // "HH:MM"
}

export interface PlanningInput {
    tasks: Task[];
    occupiedBlocks: Block[];
    availableWindows: AvailableWindow[];
}

export interface PlanItem {
    hora_inicio: string;
    hora_fin: string;
    tipo: 'tarea' | 'ocupado';
    nombre: string;
    prioridad: 'alta' | 'media' | 'baja';
}

export interface PlanResponse {
    plan: PlanItem[];
    pending: Task[];
    minutes: {
        available: number;
        fixed: number;
        scheduled: number;
        free: number;
    };
}
