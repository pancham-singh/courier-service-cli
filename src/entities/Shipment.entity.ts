import { IShipment } from '../types';
import { Package } from './Package.entity';

export class Shipment implements IShipment {
    packages: Package[];
    totalWeight: number;
    maxDistance: number;

    constructor(packages: Package[], maxDistance: number | null = null) {
        this.packages = packages;
        this.totalWeight = packages.reduce((sum, pkg) => sum + pkg.weight, 0);
        this.maxDistance = maxDistance ?? Math.max(...packages.map(p => p.distance));
    }

    getPackageIds(): string[] {
        return this.packages.map(p => p.id);
    }

    contains(packageId: string): boolean {
        return this.packages.some(p => p.id === packageId);
    }

    toString(): string {
        return `Shipment(packages=[${this.getPackageIds().join(', ')}], weight=${this.totalWeight}, distance=${this.maxDistance})`;
    }
}