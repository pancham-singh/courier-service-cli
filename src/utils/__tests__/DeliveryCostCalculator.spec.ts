jest.mock('../../providers/OfferProvider', () => {
    const OfferProviderMock = jest.fn().mockImplementation(() => ({
        calculateDiscount: jest.fn(),
    }));
    return { OfferProvider: OfferProviderMock };
});

import { DeliveryCostCalculator } from '../DeliveryCostCalculator';

const OfferModule = require('../../providers/OfferProvider');
const MockOfferProvider = OfferModule.OfferProvider as jest.MockedClass<any>;

describe('DeliveryCostCalculator', () => {
    beforeEach(() => {
        MockOfferProvider.mockClear();
    });

    test('calculatePackageCost uses OfferProvider.calculateDiscount and rounds values', () => {
        const calcMock = jest.fn().mockReturnValue(22.345);
        MockOfferProvider.mockImplementation(() => ({ calculateDiscount: calcMock }));

        const calculator = new DeliveryCostCalculator(100);
        const pkg: any = {
            id: 'T1',
            weight: 10,
            distance: 5,
            offerCode: 'ANY',
        };

        // rawCost = 100 + 10*10 + 5*5 = 225
        const result = calculator.calculatePackageCost(pkg);

        // discount rounded => 22.35
        // totalCost = 225 - 22.345 = 202.655 -> rounded => 202.66
        expect(result.discount).toBe(22.35);
        expect(result.totalCost).toBe(202.66);

        // ensure the tracked calculateDiscount mock was called with the right args
        expect(calcMock).toHaveBeenCalledWith('ANY', 10, 5, 225);
    });

    test('processPackages mutates packages with discount and totalCost', () => {
        // @ts-ignore
        const calcMock = jest.fn().mockImplementation((code: string, weight: number) => {
            return weight === 5 ? 5.555 : 10;
        });
        MockOfferProvider.mockImplementation(() => ({ calculateDiscount: calcMock }));

        // Use base 50 to match expected comments/values
        const calculator = new DeliveryCostCalculator(50);

        const packages: any[] = [
            { id: 'A', weight: 20, distance: 10, offerCode: 'A' },
            { id: 'B', weight: 5, distance: 2, offerCode: 'B' },
        ];

        const processed = calculator.processPackages(packages);

        // first package raw = 50 + 20*10 + 10*5 = 300, discount 10 => total 290
        expect(processed[0].discount).toBe(10);
        expect(processed[0].totalCost).toBe(290);

        // second package raw = 50 + 5*10 + 2*5 = 110, discount 5.555 -> rounded 5.56 => total 104.45
        expect(processed[1].discount).toBe(5.56);
        expect(processed[1].totalCost).toBe(104.45);

        // Optionally ensure calculateDiscount was called for each package
        expect(calcMock).toHaveBeenCalledTimes(2);
    });
});
