import { Package } from '../entities/Package.entity';
import { DeliveryProvider } from '../providers/DeliveryProvider';
import {ShipmentProvider} from '../providers/ShipmentProvider';

export class TimeEstimator {
    private deliveryProvider: DeliveryProvider;
    private shipmentProvider: ShipmentProvider;

    constructor(numVehicles: number, maxSpeed: number, maxWeight: number) {
        this.deliveryProvider = new DeliveryProvider(numVehicles, maxSpeed, maxWeight);
        this.shipmentProvider = new ShipmentProvider(maxWeight);
    }


    private roundTime(time: number): number {
        return Math.floor(time * 100) / 100;
    }

    estimateDeliveryTimes(packages: Package[]): Package[] {
        this.deliveryProvider.reset();

        // Create a copy of packages for processing
        const remainingPackages = packages.map(p => p.clone());
        let currentTime = 0;

        while (remainingPackages.length > 0) {
            // Find optimal shipments for remaining packages
            const shipments = this.shipmentProvider.findOptimalShipments(remainingPackages);

            if (shipments.length === 0) {
                break;
            }

            // Take the first (best) shipment
            const shipment = shipments[0];

            // Assign to next available vehicle
            const { deliveryTime, vehicle } = this.deliveryProvider.assignShipment(shipment, currentTime);

            if (deliveryTime >= 0 && vehicle) {
                // Update delivery times for packages in this shipment
                shipment.packages.forEach((pkg: Package) => {
                    const originalPkg = packages.find(p => p.id === pkg.id);
                    if (originalPkg) {
                        originalPkg.deliveryTime = this.roundTime(deliveryTime);
                    }
                });

                // Remove delivered packages from remaining list
                const deliveredIds = new Set(shipment.packages.map((p:Package) => p.id));
                for (let i = remainingPackages.length - 1; i >= 0; i--) {
                    if (deliveredIds.has(remainingPackages[i].id)) {
                        remainingPackages.splice(i, 1);
                    }
                }
            }

            // Update current time to next vehicle availability
            currentTime = this.deliveryProvider.getEarliestAvailableTime();
        }

        return packages;
    }

    getShipmentStatus() {
        return this.deliveryProvider.getStatus();
    }
}