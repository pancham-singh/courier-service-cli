import { ICostResult } from '../types';
import {OfferProvider} from '../providers/OfferProvider';
import {Package} from '../entities/Package.entity';

export class DeliveryCostCalculator {
    private offerProvider: OfferProvider;

    constructor(private baseDeliveryCost: number) {
        this.offerProvider = new OfferProvider();
    }

    private calculateRawCost(weight: number, distance: number): number {
        return this.baseDeliveryCost + weight * 10 + distance * 5;
    }

    calculatePackageCost(pkg: Package): ICostResult {
        // Calculate raw delivery cost
        const rawCost = this.calculateRawCost(pkg.weight, pkg.distance);

        // Calculate discount
        const discount = this.offerProvider.calculateDiscount(
            pkg.offerCode,
            pkg.weight,
            pkg.distance,
            rawCost
        );

        // Calculate total cost
        const totalCost = rawCost - (!discount ? 0 : discount);
        const totalDiscount = discount || 0;
        return {
            discount: Math.round(totalDiscount * 100) / 100,
            totalCost: Math.round(totalCost * 100) / 100
        };
    }

    processPackages(packages: Package[]): Package[] {
        return packages.map(pkg => {
            const { discount, totalCost } = this.calculatePackageCost(pkg);
            pkg.discount = discount;
            pkg.totalCost = totalCost;
            return pkg;
        });
    }

    getOfferProvider(): OfferProvider {
        return this.offerProvider;
    }
}