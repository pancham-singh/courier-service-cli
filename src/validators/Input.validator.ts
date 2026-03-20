import { IParsedInput, IVehicleInfo } from '../types';
import {Package} from '../entities/Package.entity';

export class InputValidator {
    static parse(inputLine: string): IParsedInput {
        const parts = inputLine.trim().split(/\s+/);

        if (parts.length < 2) {
            throw new Error('Invalid input format: insufficient data');
        }

        // First two are base_cost and package_count
        const baseCost = parseFloat(parts[0]);
        const packageCount = parseInt(parts[1], 10);
        console.log({ baseCost, packageCount });

        if (isNaN(baseCost) || isNaN(packageCount) || packageCount < 0) {
            throw new Error('Invalid base cost or package count');
        }

        // Parse packages (each package has 4 fields: id, weight, distance, offer_code)
        const packages: Package[] = [];
        let idx = 2;

        for (let i = 0; i < packageCount; i++) {
            if (idx + 3 >= parts.length) {
                throw new Error(`Insufficient data for package ${i + 1}`);
            }

            const id = parts[idx];
            const weight = parseFloat(parts[idx + 1]);
            const distance = parseFloat(parts[idx + 2]);
            const offerCode = parts[idx + 3];

            if (isNaN(weight) || isNaN(distance) || weight < 0 || distance < 0) {
                throw new Error(`Invalid weight or distance for package ${id}`);
            }

            const pkg = new Package(id, weight, distance, offerCode);
            packages.push(pkg);
            idx += 4;
        }

        // If there are more parameters, they are vehicle info
        const vehicleInfo: IVehicleInfo = {
            numVehicles: 0,
            maxSpeed: 0,
            maxWeight: 0
        };

        if (idx < parts.length) {
            if (idx + 2 >= parts.length) {
                throw new Error('Incomplete vehicle information');
            }

            const numVehicles = parseInt(parts[idx], 10);
            const maxSpeed = parseFloat(parts[idx + 1]);
            const maxWeight = parseFloat(parts[idx + 2]);

            if (isNaN(numVehicles) || isNaN(maxSpeed) || isNaN(maxWeight) ||
                numVehicles < 0 || maxSpeed < 0 || maxWeight < 0) {
                throw new Error('Invalid vehicle information');
            }

            vehicleInfo.numVehicles = numVehicles;
            vehicleInfo.maxSpeed = maxSpeed;
            vehicleInfo.maxWeight = maxWeight;
        }

        return {
            baseCost,
            packages,
            vehicleInfo
        };
    }

    static hasVehicleInfo(inputLine: string): boolean {
        const parts = inputLine.trim().split(/\s+/);
        const packageCount = parseInt(parts[1], 10);
        const expectedLength = 2 + packageCount * 4;

        return parts.length > expectedLength;
    }

    static validatePackages(packages: Package[]): boolean {
        return packages.every(p =>
            p.weight > 0 &&
            p.distance > 0 &&
            p.id &&
            p.id.trim().length > 0
        );
    }

    static validateVehicleInfo(info: IVehicleInfo): boolean {
        return info.numVehicles > 0 && info.maxSpeed > 0 && info.maxWeight > 0;
    }
}