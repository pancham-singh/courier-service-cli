import { IShipmentAssignment, IFleetStatus } from '../types';
import {Vehicle} from '../entities/Vehicle.entity';
import {Shipment} from '../entities/Shipment.entity';

export class DeliveryProvider {
    private vehicles: Vehicle[];
    private availableVehicles: Vehicle[];

    constructor(numVehicles: number, maxSpeed: number, maxWeight: number) {
        this.vehicles = [];
        this.availableVehicles = [];

        // Initialize vehicles
        for (let i = 0; i < numVehicles; i++) {
            const vehicle = new Vehicle(i, maxWeight, maxSpeed);
            this.vehicles.push(vehicle);
            this.availableVehicles.push(vehicle);
        }

        // Sort by available time initially
        this.sortAvailableVehicles();
    }
    private sortAvailableVehicles(): void {
        this.availableVehicles.sort((a, b) => a.availableTime - b.availableTime);
    }

    getNextAvailableVehicle(currentTime: number): Vehicle | null {
        const available = this.availableVehicles.filter(v => v.availableTime <= currentTime);
        if (available.length > 0) {
            // Return the one with earliest available time
            return available.reduce((earliest, v) =>
                v.availableTime < earliest.availableTime ? v : earliest
            );
        }
        return null;
    }

    getEarliestAvailableTime(): number {
        if (this.availableVehicles.length === 0) return 0;
        return Math.min(...this.availableVehicles.map(v => v.availableTime));
    }

    assignShipment(shipment: Shipment, currentTime: number): IShipmentAssignment {
        // Find all vehicles that can carry this weight
        const capableVehicles = this.availableVehicles.filter(v => v.canCarry(shipment.totalWeight));

        if (capableVehicles.length === 0) {
            return { deliveryTime: -1, vehicle: null };
        }

        // Find the vehicle with earliest available time
        const bestVehicle = capableVehicles.reduce((best, v) =>
            v.availableTime < best.availableTime ? v : best
        );

        // Remove from available vehicles list
        this.availableVehicles = this.availableVehicles.filter(v => v.id !== bestVehicle.id);

        // Assign shipment
        const deliveryTime = bestVehicle.assignShipment(
            shipment,
            Math.max(currentTime, bestVehicle.availableTime)
        );

        // Add back to available vehicles with new available time
        this.availableVehicles.push(bestVehicle);
        this.sortAvailableVehicles();

        return { deliveryTime, vehicle: bestVehicle };
    }

    reset(): void {
        this.vehicles.forEach(v => v.reset());
        this.availableVehicles = [...this.vehicles];
        this.sortAvailableVehicles();
    }

    getStatus(): IFleetStatus {
        return {
            totalVehicles: this.vehicles.length,
            availableVehicles: this.availableVehicles.length,
            vehicles: this.vehicles.map(v => v.toJSON())
        };
    }

    getAllVehicles(): Vehicle[] {
        return [...this.vehicles];
    }


    getAvailableVehicles(): Vehicle[] {
        return [...this.availableVehicles];
    }
}