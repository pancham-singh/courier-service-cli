import {Package} from "../entities/Package.entity";
import {Shipment} from "../entities/Shipment.entity";
import {Vehicle} from "../entities/Vehicle.entity";

export interface IPackage {
    id: string;
    weight: number;
    distance: number;
    offerCode: string;
    discount: number;
    totalCost: number;
    deliveryTime: number;
}

export interface IVehicle {
    id: number;
    maxWeight: number;
    speed: number;
    availableTime: number;
    currentShipment: Shipment | null;
}

export interface IShipment {
    packages: Package[];
    totalWeight: number;
    maxDistance: number;
}

export interface IOfferCriteria {
    offerCode: string;
    isApplicable(weight: number, distance: number): boolean;
    getDiscountPercentage(): number;
}


export interface IOfferConfig {
    code: string;
    discount: number;
    weightMin: number;
    weightMax: number;
    distanceMin: number;
    distanceMax: number;
}

export interface IParsedInput {
    baseCost: number;
    packages: Package[];
    vehicleInfo: IVehicleInfo;
}

export interface IVehicleInfo {
    numVehicles: number;
    maxSpeed: number;
    maxWeight: number;
}

export interface ICostResult {
    discount: number;
    totalCost: number;
}

export interface IShipmentAssignment {
    deliveryTime: number;
    vehicle: Vehicle | null;
}

export interface IFleetStatus {
    totalVehicles: number;
    availableVehicles: number;
    vehicles: Array<{
        id: number;
        availableTime: number;
        currentShipment: string[] | null;
    }>;
}