import { IOfferCriteria } from '../types';

export abstract class OfferCriteria implements IOfferCriteria {
    constructor(public offerCode: string) {
        if (this.constructor === OfferCriteria) {
            throw new Error('OfferCriteria is an abstract class and cannot be instantiated');
        }
    }

    abstract isApplicable(weight: number, distance: number): boolean;
    abstract getDiscountPercentage(): number;
}