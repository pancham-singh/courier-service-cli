import { DeliveryProvider } from '../DeliveryProvider';
import type { Vehicle as VehicleType } from '../../entities/Vehicle.entity';

jest.mock('../../entities/Vehicle.entity', () => {
    const VehicleMock = jest.fn().mockImplementation((id: number) => {
        return {
            id,
            availableTime: 0,
            canCarry: jest.fn(),
            assignShipment: jest.fn(),
            reset: jest.fn(),
            toJSON: jest.fn().mockImplementation(() => ({ id })),
        };
    });
    return { Vehicle: VehicleMock };
});

describe('DeliveryProvider', () => {
    const VehicleModule = require('../../entities/Vehicle.entity');
    const MockVehicle = VehicleModule.Vehicle as jest.MockedClass<any>;

    beforeEach(() => {
        MockVehicle.mockClear();
    });

    test('initializes vehicles and available vehicles', () => {
        const provider = new DeliveryProvider(3, 100, 50);
        expect(provider.getAllVehicles().length).toBe(3);
        expect(provider.getAvailableVehicles().length).toBe(3);
        expect(provider.getEarliestAvailableTime()).toBe(0);
    });

    test('getNextAvailableVehicle returns vehicle with availableTime <= currentTime', () => {
        const provider = new DeliveryProvider(2, 100, 50);
        const vehicles = provider.getAllVehicles() as VehicleType[];

        vehicles[0].availableTime = 10;
        vehicles[1].availableTime = 5;

        const next = provider.getNextAvailableVehicle(6);
        expect(next).not.toBeNull();
        expect(next?.id).toBe(1); // vehicle with availableTime 5
    });

    test('assignShipment returns -1 when no capable vehicle', () => {
        const provider = new DeliveryProvider(2, 100, 50);
        const vehicles = provider.getAllVehicles() as VehicleType[];

        vehicles.forEach(v => {
            v.canCarry = jest.fn().mockReturnValue(false)
        });

        const shipment: any = { totalWeight: 100 };
        const result = provider.assignShipment(shipment, 0);
        expect(result.deliveryTime).toBe(-1);
        expect(result.vehicle).toBeNull();
    });

    test('reset calls reset on each vehicle and restores available vehicles', () => {
        const provider = new DeliveryProvider(2, 100, 50);
        const vehicles = provider.getAllVehicles() as VehicleType[];

        // simulate a change: mark vehicles unavailable by setting high availableTime
        vehicles.forEach(v => (v.availableTime = 999));

        // call reset
        provider.reset();

        // reset() should have been called on each vehicle mock
        vehicles.forEach(v => expect(v.reset).toHaveBeenCalled());

        // available vehicles restored
        expect(provider.getAvailableVehicles().length).toBe(provider.getAllVehicles().length);
    });

    test('getStatus returns expected fleet info', () => {
        const provider = new DeliveryProvider(2, 100, 50);
        const status = provider.getStatus();
        expect(status.totalVehicles).toBe(2);
        expect(status.availableVehicles).toBe(2);
        expect(Array.isArray(status.vehicles)).toBe(true);
        expect(status.vehicles.length).toBe(2);
        // toJSON returns { id } per mock
        expect(status.vehicles[0]).toHaveProperty('id');
    });
});
