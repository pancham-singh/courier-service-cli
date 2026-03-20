jest.mock('../../entities/Package.entity', () => {
    class Package {
        id: string;
        weight: number;
        distance: number;
        deliveryTime?: number;
        constructor(id: string, weight = 0, distance = 0) {
            this.id = id;
            this.weight = weight;
            this.distance = distance;
            this.deliveryTime = undefined;
        }
        clone() {
            return new Package(this.id, this.weight, this.distance);
        }
    }
    return { Package };
});

jest.mock('../../providers/DeliveryProvider', () => {
    const DeliveryProvider = jest.fn().mockImplementation(() => ({
        reset: jest.fn(),
        assignShipment: jest.fn(),
        getEarliestAvailableTime: jest.fn(),
        getStatus: jest.fn(),
    }));
    return { DeliveryProvider };
});

jest.mock('../../providers/ShipmentProvider', () => {
    const ShipmentProvider = jest.fn().mockImplementation(() => ({
        findOptimalShipments: jest.fn(),
    }));
    return { ShipmentProvider };
});

import { TimeEstimator } from '../TimeEstimator';

const PackageModule = require('../../entities/Package.entity');
const MockPackage = PackageModule.Package as any;

const DeliveryModule = require('../../providers/DeliveryProvider');
const MockDeliveryProvider = DeliveryModule.DeliveryProvider as jest.MockedClass<any>;

const ShipmentModule = require('../../providers/ShipmentProvider');
const MockShipmentProvider = ShipmentModule.ShipmentProvider as jest.MockedClass<any>;

describe('TimeEstimator', () => {
    beforeEach(() => {
        MockDeliveryProvider.mockClear();
        MockShipmentProvider.mockClear();
    });

    test('returns packages unchanged when no shipments found', () => {
        // Arrange: make shipment provider return no shipments
        MockShipmentProvider.mockImplementation(() => ({
            findOptimalShipments: jest.fn().mockReturnValue([]),
        }));
        const mockReset = jest.fn();
        MockDeliveryProvider.mockImplementation(() => ({
            reset: mockReset,
            assignShipment: jest.fn(),
            getEarliestAvailableTime: jest.fn().mockReturnValue(0),
            getStatus: jest.fn(),
        }));

        const estimator = new TimeEstimator(2, 100, 100);

        const p1 = new MockPackage('P1', 10, 5);
        const p2 = new MockPackage('P2', 20, 10);
        const input = [p1, p2];

        // Act
        const result = estimator.estimateDeliveryTimes(input);

        // Assert
        expect(mockReset).toHaveBeenCalled();
        expect(result.length).toBe(2);
        expect(result[0].deliveryTime).toBeUndefined();
        expect(result[1].deliveryTime).toBeUndefined();
    });

    test('assigns delivery times and rounds to two decimals (floor behavior)', () => {
        // Arrange: shipmentProvider returns one-package shipments for remainingPackages
        MockShipmentProvider.mockImplementation(() => ({
            findOptimalShipments: jest.fn().mockImplementation((remaining: any[]) => {
                if (!remaining || remaining.length === 0) return [];
                const pkg = remaining[0];
                return [{
                    packages: [pkg],
                    totalWeight: pkg.weight,
                    maxDistance: pkg.distance,
                }];
            }),
        }));

        // assignShipment returns a deliveryTime with more than 2 decimals; getEarliestAvailableTime returns same for loop progression
        const assignMock = jest.fn().mockReturnValue({ deliveryTime: 10.129, vehicle: { id: 'V1' } });
        const getEarliestMock = jest.fn().mockReturnValue(10.129);
        const resetMock = jest.fn();

        MockDeliveryProvider.mockImplementation(() => ({
            reset: resetMock,
            assignShipment: assignMock,
            getEarliestAvailableTime: getEarliestMock,
            getStatus: jest.fn(),
        }));

        const estimator = new TimeEstimator(1, 100, 50);

        const pA = new MockPackage('A', 10, 5);
        const pB = new MockPackage('B', 15, 8);
        const input = [pA, pB];

        // Act
        const out = estimator.estimateDeliveryTimes(input);

        // Assert: both packages should receive rounded deliveryTimes (floor to 2 decimals -> 10.12)
        expect(resetMock).toHaveBeenCalled();
        expect(assignMock).toHaveBeenCalledTimes(2);
        expect(out[0].deliveryTime).toBe(10.12);
        expect(out[1].deliveryTime).toBe(10.12);
    });

    test('getShipmentStatus proxies to DeliveryProvider.getStatus', () => {
        const fakeStatus = { totalVehicles: 2, availableVehicles: 1, vehicles: [] };
        MockShipmentProvider.mockImplementation(() => ({
            findOptimalShipments: jest.fn().mockReturnValue([]),
        }));
        MockDeliveryProvider.mockImplementation(() => ({
            reset: jest.fn(),
            assignShipment: jest.fn(),
            getEarliestAvailableTime: jest.fn().mockReturnValue(0),
            getStatus: jest.fn().mockReturnValue(fakeStatus),
        }));

        const estimator = new TimeEstimator(2, 100, 50);
        const status = estimator.getShipmentStatus();
        expect(status).toBe(fakeStatus);
    });
});
