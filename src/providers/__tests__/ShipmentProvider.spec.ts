import { ShipmentProvider } from '../ShipmentProvider';

describe('ShipmentProvider', () => {
    test('returns empty array for empty input', () => {
        const provider = new ShipmentProvider(100);
        const result = provider.findOptimalShipments([]);
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(0);
    });

    test('groups packages optimally into shipments', () => {
        const provider = new ShipmentProvider(100);

        const packages = [
            { id: 'P1', weight: 100, distance: 30 },
            { id: 'P2', weight: 50, distance: 10 },
            { id: 'P3', weight: 50, distance: 20 },
        ];

        const shipments = provider.findOptimalShipments(packages as any);

        // Expect two shipments: one with the two 50s (total 100) and one with the single 100
        expect(shipments.length).toBe(2);

        // one shipment should have 2 packages totaling 100
        const twoPkgShipment = shipments.find(s => s.packages.length === 2);
        expect(twoPkgShipment).toBeDefined();
        expect(twoPkgShipment!.totalWeight).toBe(100);

        // the other should be the single 100-weight package
        const singleShipment = shipments.find(s => s.packages.length === 1 && s.packages[0].id === 'P1');
        expect(singleShipment).toBeDefined();
        expect(singleShipment!.totalWeight).toBe(100);

        // both shipments should be valid under the max weight
        expect(provider.isValidShipment(twoPkgShipment!)).toBe(true);
        expect(provider.isValidShipment(singleShipment!)).toBe(true);
    });

    test('returns single overweight shipment and isValidShipment is false', () => {
        const provider = new ShipmentProvider(50);

        const packages = [
            { id: 'X1', weight: 60, distance: 15 },
        ];

        const shipments = provider.findOptimalShipments(packages as any);

        expect(shipments.length).toBe(1);
        const s = shipments[0];
        expect(s.packages.length).toBe(1);
        expect(s.totalWeight).toBe(60);

        // overweight relative to provider max
        expect(provider.isValidShipment(s)).toBe(false);
    });
});
