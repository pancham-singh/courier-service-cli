import { IPackage } from '../types';
export class Package implements IPackage {
    id: string;
    weight: number;
    distance: number;
    offerCode: string;
    discount: number = 0;
    totalCost: number = 0;
    deliveryTime: number = 0;

    constructor(id: string, weight: number, distance: number, offerCode: string) {
        this.id = id;
        this.weight = weight;
        this.distance = distance;
        this.offerCode = offerCode;
    }
    clone(): Package {
        const pkg = new Package(this.id, this.weight, this.distance, this.offerCode);
        pkg.discount = this.discount;
        pkg.totalCost = this.totalCost;
        pkg.deliveryTime = this.deliveryTime;
        return pkg;
    }

    toJSON(): IPackage {
        return {
            id: this.id,
            weight: this.weight,
            distance: this.distance,
            offerCode: this.offerCode,
            discount: this.discount,
            totalCost: this.totalCost,
            deliveryTime: this.deliveryTime
        };
    }
}