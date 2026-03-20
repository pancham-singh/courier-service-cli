import { OfferProvider } from '../OfferProvider';
import type { IOfferConfig } from '../../types';

describe('OfferProvider', () => {
    test('initializes with default offers', () => {
        const provider = new OfferProvider();
        expect(provider.hasOffer('OFR001')).toBe(true);
        expect(provider.hasOffer('OFR002')).toBe(true);
        expect(provider.hasOffer('OFR003')).toBe(true);
        expect(provider.getAllOffers().length).toBe(3);
    });

    test('calculateDiscount returns correct discount when offer is applicable', () => {
        const provider = new OfferProvider();
        // OFR001: discount 10% for weight 70-200 and distance 0-200
        const deliveryCost = 1000;
        const discount = provider.calculateDiscount('OFR001', 100, 100, deliveryCost);
        expect(discount).toBe(100); // 10% of 1000
    });

    test('calculateDiscount returns 0 when offer is not applicable', () => {
        const provider = new OfferProvider();
        // OFR002 requires weight >= 100; using weight 80 should be not applicable
        const discount = provider.calculateDiscount('OFR002', 80, 100, 1000);
        expect(discount).toBe(0);
    });

    test('calculateDiscount returns 0 for "NA" and unknown offers', () => {
        const provider = new OfferProvider();
        expect(provider.calculateDiscount('NA', 100, 100, 500)).toBe(0);
        expect(provider.calculateDiscount('UNKNOWN', 100, 100, 500)).toBe(0);
    });

    test('calculateDiscount rounds to 2 decimal places', () => {
        const provider = new OfferProvider();
        // OFR002 has 7% discount. Use values that make offer applicable.
        const deliveryCost = 1234;
        const discount = provider.calculateDiscount('OFR002', 150, 100, deliveryCost);
        // 1234 * 0.07 = 86.38 -> should be rounded to 86.38
        expect(discount).toBe(86.38);
    });

    test('addOffersFromConfig adds new offers', () => {
        const provider = new OfferProvider();
        const configs: IOfferConfig[] = [
            {
                code: 'OFR004',
                discount: 12,
                weightMin: 20,
                weightMax: 80,
                distanceMin: 10,
                distanceMax: 100,
            },
        ];
        provider.addOffersFromConfig(configs);
        expect(provider.hasOffer('OFR004')).toBe(true);

        // ensure newly added offer can produce a discount when applicable
        const discount = provider.calculateDiscount('OFR004', 50, 50, 200);
        // 12% of 200 = 24
        expect(discount).toBe(24);
    });

    test('removeOffer and clear behave correctly', () => {
        const provider = new OfferProvider();
        // remove an existing offer
        expect(provider.removeOffer('OFR001')).toBe(true);
        expect(provider.hasOffer('OFR001')).toBe(false);

        // clear all offers
        provider.clear();
        expect(provider.getAllOffers().length).toBe(0);
    });
});
