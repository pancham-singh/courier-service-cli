import { IVehicle } from '../types';
import { Shipment } from './Shipment.entity';
export class Vehicle implements IVehicle {
    id: number;
    maxWeight: number;
    speed: number;
    availableTime: number = 0;
    currentShipment: Shipment | null = null;

    constructor(id: number, maxWeight: number, speed: number) {
        this.id = id;
        this.maxWeight = maxWeight;
        this.speed = speed;
    }

    canCarry(weight: number): boolean {
        return weight <= this.maxWeight;
    }
    assignShipment(shipment: Shipment, currentTime: number): number {
        this.currentShipment = shipment;
        const tripDuration = shipment.maxDistance / this.speed;
        this.availableTime = currentTime + (2 * tripDuration); // Round trip
        return currentTime + tripDuration; // One-way delivery time
    }

    reset(): void {
        this.availableTime = 0;
        this.currentShipment = null;
    }

    toJSON(): Omit<IVehicle, 'currentShipment'> & { currentShipment: string[] | null } {
        return {
            id: this.id,
            maxWeight: this.maxWeight,
            speed: this.speed,
            availableTime: this.availableTime,
            currentShipment: this.currentShipment ? this.currentShipment.getPackageIds() : null
        };
    }
}