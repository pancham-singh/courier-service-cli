import { IOfferConfig } from '../types';
import {RangeOffer} from "../offers/RangeOffer";
import {OfferCriteria} from "../offers/OfferCriteria";

export class OfferProvider {
    private offers: Map<string, OfferCriteria>;

    constructor() {
        this.offers = new Map();
        this.initializeDefaultOffers();
    }

    private initializeDefaultOffers(): void {
        this.addOffer(new RangeOffer('OFR001', 10, 70, 200, 0, 200));
        this.addOffer(new RangeOffer('OFR002', 7, 100, 250, 50, 150));
        this.addOffer(new RangeOffer('OFR003', 5, 10, 150, 50, 250));
    }

    addOffer(criteria: OfferCriteria): void {
        this.offers.set(criteria.offerCode, criteria);
    }

    addOffersFromConfig(configs: IOfferConfig[]): void {
        configs.forEach(config => {
            this.addOffer(
                new RangeOffer(
                    config.code,
                    config.discount,
                    config.weightMin,
                    config.weightMax,
                    config.distanceMin,
                    config.distanceMax
                )
            );
        });
    }

    removeOffer(offerCode: string): boolean {
        return this.offers.delete(offerCode);
    }

    hasOffer(offerCode: string): boolean {
        return this.offers.has(offerCode);
    }

    getOffer(offerCode: string): OfferCriteria | undefined {
        return this.offers.get(offerCode);
    }

    getAllOffers(): OfferCriteria[] {
        return Array.from(this.offers.values());
    }

    calculateDiscount(
        offerCode: string,
        weight: number,
        distance: number,
        deliveryCost: number
    ): number {
        // Handle "NA" or non-existent offers
        if (offerCode === 'NA' || !this.offers.has(offerCode)) {
            return 0;
        }

        const offer = this.offers.get(offerCode)!;
        if (offer.isApplicable(weight, distance)) {
            const discount = deliveryCost * (offer.getDiscountPercentage() / 100);
            return Math.round(discount * 100) / 100; // Round to 2 decimal places
        }

        return 0;
    }

    clear(): void {
        this.offers.clear();
    }
}