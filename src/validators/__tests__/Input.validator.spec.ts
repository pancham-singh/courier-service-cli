import { InputValidator } from '../Input.validator';
import { Package } from '../../entities/Package.entity';

describe('InputValidator', () => {
    test('parses input without vehicle info', () => {
        const line = '100 2 P1 50 30 OFR001 P2 75 125 OFR002';
        const parsed = InputValidator.parse(line);

        expect(parsed.baseCost).toBe(100);
        expect(parsed.packages.length).toBe(2);
        expect(parsed.packages[0].id).toBe('P1');
        expect(parsed.packages[0].weight).toBe(50);
        expect(parsed.packages[0].distance).toBe(30);
        expect(parsed.packages[0].offerCode).toBe('OFR001');
        expect(parsed.vehicleInfo.numVehicles).toBe(0);
        expect(InputValidator.hasVehicleInfo(line)).toBe(false);
    });

    test('parses input with vehicle info', () => {
        const line = '100 1 P1 50 30 NA 3 70 200';
        const parsed = InputValidator.parse(line);

        expect(parsed.baseCost).toBe(100);
        expect(parsed.packages.length).toBe(1);
        expect(parsed.vehicleInfo.numVehicles).toBe(3);
        expect(parsed.vehicleInfo.maxSpeed).toBe(70);
        expect(parsed.vehicleInfo.maxWeight).toBe(200);
        expect(InputValidator.hasVehicleInfo(line)).toBe(true);
    });

    test('throws on insufficient header data', () => {
        expect(() => InputValidator.parse('100')).toThrow('Invalid input format: insufficient data');
    });

    test('throws on invalid base cost or package count', () => {
        expect(() => InputValidator.parse('abc 1 P1 10 10 NA')).toThrow('Invalid base cost or package count');
        expect(() => InputValidator.parse('100 xyz P1 10 10 NA')).toThrow('Invalid base cost or package count');
    });

    test('throws when package data is incomplete', () => {
        const line = '100 2 P1 10 10 NA'; // only one package provided but packageCount=2
        expect(() => InputValidator.parse(line)).toThrow('Insufficient data for package 2');
    });

    test('throws when package weight/distance invalid', () => {
        const line = '100 1 P1 -5 10 NA';
        expect(() => InputValidator.parse(line)).toThrow('Invalid weight or distance for package P1');

        const line2 = '100 1 P1 5 -10 NA';
        expect(() => InputValidator.parse(line2)).toThrow('Invalid weight or distance for package P1');
    });

    test('throws on incomplete or invalid vehicle info', () => {
        const incomplete = '100 1 P1 10 10 NA 2 50'; // missing maxWeight
        expect(() => InputValidator.parse(incomplete)).toThrow('Incomplete vehicle information');

        const invalid = '100 1 P1 10 10 NA -1 50 100';
        expect(() => InputValidator.parse(invalid)).toThrow('Invalid vehicle information');
    });

    test('validatePackages returns true for valid packages and false otherwise', () => {
        const validPkgs = [
            new Package('A', 10, 5, 'NA'),
            new Package('B', 1, 1, 'OFR')
        ];
        expect(InputValidator.validatePackages(validPkgs)).toBe(true);

        const zeroWeight = [
            new Package('X', 0, 5, 'NA')
        ];
        expect(InputValidator.validatePackages(zeroWeight)).toBe(false);

        const emptyId = [
            new Package('', 5, 5, 'NA')
        ];
        expect(InputValidator.validatePackages(emptyId)).toBe(false);
    });

    test('validateVehicleInfo returns true for valid info and false otherwise', () => {
        expect(InputValidator.validateVehicleInfo({ numVehicles: 2, maxSpeed: 70, maxWeight: 200 })).toBe(true);
        expect(InputValidator.validateVehicleInfo({ numVehicles: 0, maxSpeed: 70, maxWeight: 200 })).toBe(false);
        expect(InputValidator.validateVehicleInfo({ numVehicles: 2, maxSpeed: 0, maxWeight: 200 })).toBe(false);
        expect(InputValidator.validateVehicleInfo({ numVehicles: 2, maxSpeed: 70, maxWeight: 0 })).toBe(false);
    });
});
