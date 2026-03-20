jest.mock('prompt', () => ({ start: jest.fn(), get: jest.fn() }));
jest.mock('../../utils/DeliveryCostCalculator', () => {
    return {
        DeliveryCostCalculator: jest.fn().mockImplementation(() => ({
            processPackages: jest.fn(),
        })),
    };
});
jest.mock('../../utils/TimeEstimator', () => {
    return {
        TimeEstimator: jest.fn().mockImplementation(() => ({
            estimateDeliveryTimes: jest.fn(),
        })),
    };
});

import { InteractiveCLI } from '../index';

const Prompt = require('prompt');
const MockDelivery = require('../../utils/DeliveryCostCalculator').DeliveryCostCalculator as jest.MockedClass<any>;
const MockTimeEstimator = require('../../utils/TimeEstimator').TimeEstimator as jest.MockedClass<any>;

describe('InteractiveCLI', () => {
    let cli: any;

    beforeEach(() => {
        // suppress console output
        jest.spyOn(console, 'log').mockImplementation(() => {});
        (Prompt.start as jest.Mock).mockClear();

        // fresh instance each test
        cli = new (InteractiveCLI as any)();

        // ensure mocks cleared
        MockDelivery.mockClear();
        MockTimeEstimator.mockClear();
    });

    afterEach(() => {
        (console.log as jest.Mock).mockRestore();
    });

    test('estimateDeliveryCost: collects input, invokes calculator and displays results', async () => {
        const processedPackages = [{ id: 'PKG1', discount: 5, totalCost: 150 }];

        // Make DeliveryCostCalculator.processPackages return prepared result
        MockDelivery.mockImplementation(() => ({ processPackages: jest.fn().mockReturnValue(processedPackages) }));

        // sequence of prompts: baseInfo, packageInfo (one package)
        (cli as any).promptUser = jest
            .fn()
            .mockResolvedValueOnce({ baseInfo: '100 1' })
            .mockResolvedValueOnce({ packageInfo: 'PKG1 5 5 OFR001' });

        // stub out askToContinue and display method to observe calls
        (cli as any).askToContinue = jest.fn().mockResolvedValue(undefined);
        const displaySpy = jest.spyOn(cli as any, 'displayCostResults').mockImplementation(() => {});

        await (cli as any).estimateDeliveryCost();

        // DeliveryCostCalculator constructed with baseCost 100
        expect(MockDelivery).toHaveBeenCalledWith(100);

        // displayCostResults called with processedPackages
        expect(displaySpy).toHaveBeenCalledWith(processedPackages);
    });

    test('estimateDeliveryTime: collects input, builds TimeEstimator and displays time results', async () => {
        const processedPackages = [{ id: 'PKG2', discount: 2, totalCost: 120 }];
        const withTime = [{ id: 'PKG2', discount: 2, totalCost: 120, deliveryTime: 2.5 }];

        // Mock delivery calculator to return processed packages
        MockDelivery.mockImplementation(() => ({ processPackages: jest.fn().mockReturnValue(processedPackages) }));

        // Mock TimeEstimator to return packages with time
        MockTimeEstimator.mockImplementation(() => ({ estimateDeliveryTimes: jest.fn().mockReturnValue(withTime) }));

        // sequence: baseInfo, packageInfo, vehicleInfo
        (cli as any).promptUser = jest
            .fn()
            .mockResolvedValueOnce({ baseInfo: '50 1' })
            .mockResolvedValueOnce({ packageInfo: 'PKG2 10 25 OFR000' })
            .mockResolvedValueOnce({ vehicleInfo: '2 70 200' });

        (cli as any).askToContinue = jest.fn().mockResolvedValue(undefined);
        const displaySpy = jest.spyOn(cli as any, 'displayTimeResults').mockImplementation(() => {});

        await (cli as any).estimateDeliveryTime();

        // TimeEstimator constructed with provided vehicle info
        expect(MockTimeEstimator).toHaveBeenCalledWith(2, 70, 200);

        // displayTimeResults called with the estimator output
        expect(displaySpy).toHaveBeenCalledWith(withTime);
    });
});
