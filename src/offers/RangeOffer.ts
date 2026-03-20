import { OfferCriteria } from './OfferCriteria';

export class RangeOffer extends OfferCriteria {
    private weightMin: number;
    private weightMax: number;
    private distanceMin: number;
    private distanceMax: number;
    private discount: number;

    constructor(
        offerCode: string,
        discount: number,
        weightMin: number,
        weightMax: number,
        distanceMin: number,
        distanceMax: number
    ) {
        super(offerCode);
        this.discount = discount;
        this.weightMin = weightMin;
        this.weightMax = weightMax;
        this.distanceMin = distanceMin;
        this.distanceMax = distanceMax;
    }

    isApplicable(weight: number, distance: number): boolean {
        return (
            weight >= this.weightMin &&
            weight <= this.weightMax &&
            distance >= this.distanceMin &&
            distance <= this.distanceMax
        );
    }

    getDiscountPercentage(): number {
        return this.discount;
    }

    toJSON() {
        return {
            offerCode: this.offerCode,
            discount: this.discount,
            weightRange: [this.weightMin, this.weightMax] as [number, number],
            distanceRange: [this.distanceMin, this.distanceMax] as [number, number]
        };
    }
}