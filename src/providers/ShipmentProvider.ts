import {Package} from '../entities/Package.entity';
import {Shipment} from '../entities/Shipment.entity';

export class ShipmentProvider {
    constructor(private maxWeight: number) {}

    private combinations<T>(array: T[], size: number): T[][] {
        const result: T[][] = [];

        const combine = (start: number, current: T[]) => {
            if (current.length === size) {
                result.push([...current]);
                return;
            }

            for (let i = start; i < array.length; i++) {
                current.push(array[i]);
                combine(i + 1, current);
                current.pop();
            }
        };

        combine(0, []);
        return result;
    }

    private findShipmentsWithCount(packages: Package[], targetCount: number): Shipment[] {
        const shipments: Shipment[] = [];
        const combinations = this.combinations(packages, targetCount);

        for (const combo of combinations) {
            const totalWeight = combo.reduce((sum, p) => sum + p.weight, 0);
            if (totalWeight <= this.maxWeight) {
                const maxDistance = Math.max(...combo.map(p => p.distance));
                shipments.push(new Shipment(combo, maxDistance));
            }
        }

        return shipments;
    }

    private findBestShipment(packages: Package[]): Shipment | null {
        if (!packages || packages.length === 0) {
            return null;
        }

        // Try different combinations to maximize package count
        // Start from largest possible package count down to 1
        const maxPackages = Math.min(packages.length, 10); // Limit search space for performance

        for (let count = maxPackages; count > 0; count--) {
            const candidates = this.findShipmentsWithCount(packages, count);

            if (candidates.length > 0) {
                // Sort by:
                // 1. Total weight (descending)
                // 2. Max distance (ascending)
                candidates.sort((a, b) => {
                    if (a.totalWeight !== b.totalWeight) {
                        return b.totalWeight - a.totalWeight; // Prefer heavier
                    }
                    return a.maxDistance - b.maxDistance; // Prefer shorter distance
                });

                return candidates[0];
            }
        }

        return null;
    }

    findOptimalShipments(packages: Package[]): Shipment[] {
        if (!packages || packages.length === 0) {
            return [];
        }

        // Sort packages by weight (descending) for better packing
        const sortedPackages = [...packages].sort((a, b) => {
            if (a.weight !== b.weight) {
                return b.weight - a.weight;
            }
            return a.distance - b.distance;
        });

        const shipments: Shipment[] = [];
        const remaining = [...sortedPackages];

        while (remaining.length > 0) {
            const bestShipment = this.findBestShipment(remaining);

            if (bestShipment) {
                shipments.push(bestShipment);

                // Remove delivered packages from remaining list
                const deliveredIds = new Set(bestShipment.packages.map(p => p.id));
                for (let i = remaining.length - 1; i >= 0; i--) {
                    if (deliveredIds.has(remaining[i].id)) {
                        remaining.splice(i, 1);
                    }
                }
            } else {
                // If no optimal shipment found, take individual packages
                remaining.sort((a, b) => {
                    if (a.weight !== b.weight) {
                        return b.weight - a.weight;
                    }
                    return a.distance - b.distance;
                });
                shipments.push(new Shipment([remaining.shift()!]));
            }
        }

        return shipments;
    }

    isValidShipment(shipment: Shipment): boolean {
        return shipment.totalWeight <= this.maxWeight;
    }
}