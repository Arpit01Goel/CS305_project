export interface DriverRow {
    id: string;
    name: string;
    phone: string;
    vehicle_no: string;
    available: number;
    lat: number | null;
    lng: number | null;
}

export interface IDriverRepository {
    findAll(): DriverRow[];
    findById(id: string): DriverRow | undefined;
    updateAvailability(driverId: string, available: boolean): void;
    updateLocation(driverId: string, lat: number, lng: number): void;
}
