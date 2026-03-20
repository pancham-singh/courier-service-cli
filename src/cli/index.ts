import prompt from 'prompt';
import chalk from 'chalk';
import {Package} from "../entities/Package.entity";
import {DeliveryCostCalculator} from "../utils/DeliveryCostCalculator";
import {TimeEstimator} from "../utils/TimeEstimator";

export class InteractiveCLI {
    private packages: Package[] = [];
    private baseCost: number = 0;
    private packageCount: number = 0;
    private vehicleInfo = {
        numVehicles: 0,
        maxSpeed: 0,
        maxWeight: 0
    };

    constructor() {
        prompt.start();
        prompt.message = '';
        prompt.delimiter = '';
    }

    async start(): Promise<void> {
        console.log(chalk.cyan.bold('\n🚚 COURIER SERVICE DELIVERY ESTIMATOR 🚚\n'));

        while (true) {
            const choice = await this.showMainMenu();

            switch (choice) {
                case '1':
                    await this.estimateDeliveryCost();
                    break;
                case '2':
                    await this.estimateDeliveryTime();
                    break;
                case '3':
                    console.log(chalk.green('\nThank you for using Courier Service Estimator. Goodbye! 👋\n'));
                    process.exit(0);
                default:
                    console.log(chalk.red('\n❌ Invalid option. Please choose 1, 2, or 3.\n'));
            }
        }
    }

    private async showMainMenu(): Promise<string> {
        console.log(chalk.yellow('Please choose an option:'));
        console.log(chalk.white('1 - Estimate Delivery Cost'));
        console.log(chalk.white('2 - Estimate Delivery Time'));
        console.log(chalk.white('3 - Exit\n'));

        const { choice } = await this.promptUser([
            {
                name: 'choice',
                description: chalk.cyan('Enter your choice'),
                type: 'string',
                required: true,
                pattern: /^[1-3]$/,
                message: 'Choice must be 1, 2, or 3'
            }
        ]);

        return choice;
    }
    private async estimateDeliveryCost(): Promise<void> {
        console.log(chalk.cyan.bold('\n📦 ESTIMATE DELIVERY COST 📦\n'));

        // Reset packages
        this.packages = [];

        // Get base delivery cost and number of packages
        await this.getBaseInfo();

        // Get package details line by line
        await this.getPackageDetails();

        // Calculate costs
        const calculator = new DeliveryCostCalculator(this.baseCost);
        const processedPackages = calculator.processPackages(this.packages);

        // Display results
        this.displayCostResults(processedPackages);

        // Ask if user wants to continue
        await this.askToContinue();
    }

    private async estimateDeliveryTime(): Promise<void> {
        console.log(chalk.cyan.bold('\n⏱️  ESTIMATE DELIVERY TIME ⏱️\n'));

        // Reset packages
        this.packages = [];

        // Get base delivery cost and number of packages
        await this.getBaseInfo();

        // Get package details line by line
        await this.getPackageDetails();

        // Get vehicle information
        await this.getVehicleInfo();

        // Step 1: Calculate costs
        const calculator = new DeliveryCostCalculator(this.baseCost);
        const processedPackages = calculator.processPackages(this.packages);

        // Step 2: Estimate delivery times
        const timeEstimator = new TimeEstimator(
            this.vehicleInfo.numVehicles,
            this.vehicleInfo.maxSpeed,
            this.vehicleInfo.maxWeight
        );

        const packagesWithTime = timeEstimator.estimateDeliveryTimes(processedPackages);

        // Display results
        this.displayTimeResults(packagesWithTime);

        // Ask if user wants to continue
        await this.askToContinue();
    }

    private async getBaseInfo(): Promise<void> {
        console.log(chalk.yellow('\nEnter base delivery cost and number of packages:'));
        console.log(chalk.gray('(e.g., 100 3)\n'));

        const { baseInfo } = await this.promptUser([
            {
                name: 'baseInfo',
                description: chalk.cyan('Base Cost & Package Count'),
                type: 'string',
                required: true,
                pattern: /^\d+(\.\d+)?\s+\d+$/,
                message: 'Please enter a valid base cost and package count (e.g., 100 3)'
            }
        ]);

        const [baseCost, packageCount] = baseInfo.split(' ').map(Number);
        this.baseCost = baseCost;
        this.packageCount = packageCount;

        console.log(chalk.green(`\n✅ Base delivery cost: $${baseCost}`));
        console.log(chalk.green(`✅ Number of packages: ${packageCount}\n`));
    }

    private async getPackageDetails(): Promise<void> {
        console.log(chalk.yellow(`\nEnter details for ${this.packageCount} packages (one per line):`));
        console.log(chalk.gray('Format: pkg_id weight distance offer_code'));
        console.log(chalk.gray('e.g., PKG1 5 5 OFR001\n'));

        for (let i = 0; i < this.packageCount; i++) {
            const { packageInfo } = await this.promptUser([
                {
                    name: 'packageInfo',
                    description: chalk.cyan(`Package ${i + 1}`),
                    type: 'string',
                    required: true,
                    pattern: /^\S+\s+\d+(\.\d+)?\s+\d+(\.\d+)?\s+\S+$/,
                    message: 'Please enter valid package details (e.g., PKG1 5 5 OFR001)'
                }
            ]);

            const [id, weight, distance, offerCode] = packageInfo.split(' ');
            const pkg = new Package(
                id,
                parseFloat(weight),
                parseFloat(distance),
                offerCode
            );

            this.packages.push(pkg);
            console.log(chalk.green(`  ✅ Package ${i + 1} recorded\n`));
        }
    }

    private async getVehicleInfo(): Promise<void> {
        console.log(chalk.yellow('\nEnter vehicle information:'));
        console.log(chalk.gray('Format: no_of_vehicles max_speed max_weight'));
        console.log(chalk.gray('e.g., 2 70 200\n'));

        const { vehicleInfo } = await this.promptUser([
            {
                name: 'vehicleInfo',
                description: chalk.cyan('Vehicle Details'),
                type: 'string',
                required: true,
                pattern: /^\d+\s+\d+(\.\d+)?\s+\d+(\.\d+)?$/,
                message: 'Please enter valid vehicle details (e.g., 2 70 200)'
            }
        ]);

        const [numVehicles, maxSpeed, maxWeight] = vehicleInfo.split(' ').map(Number);
        this.vehicleInfo = { numVehicles, maxSpeed, maxWeight };

        console.log(chalk.green(`\n✅ Vehicles: ${numVehicles}`));
        console.log(chalk.green(`✅ Max Speed: ${maxSpeed} km/hr`));
        console.log(chalk.green(`✅ Max Weight: ${maxWeight} kg\n`));
    }

    private displayCostResults(packages: Package[]): void {
        console.log(chalk.cyan.bold('\n📊 DELIVERY COST RESULTS 📊\n'));
        console.log(chalk.yellow('┌─────────┬──────────┬────────────┐'));
        console.log(chalk.yellow('│ Package │ Discount │ Total Cost │'));
        console.log(chalk.yellow('├─────────┼──────────┼────────────┤'));

        packages.forEach(pkg => {
            console.log(
                chalk.yellow('│') +
                chalk.white(` ${pkg.id.padEnd(7)} │`) +
                chalk.white(` ${pkg.discount.toString().padStart(8)} │`) +
                chalk.white(` ${pkg.totalCost.toString().padStart(10)} │`)
            );
        });

        console.log(chalk.yellow('└─────────┴──────────┴────────────┘\n'));

        // Also show in the format expected by the problem
        console.log(chalk.gray('Output format:'));
        const output = packages.map(p => `${p.id} ${Math.round(p.discount)} ${Math.round(p.totalCost)}`).join(' ');
        console.log(chalk.white.bold(output + '\n'));
    }

    private displayTimeResults(packages: Package[]): void {
        console.log(chalk.cyan.bold('\n⏱️  DELIVERY TIME RESULTS ⏱️\n'));
        console.log(chalk.yellow('┌─────────┬──────────┬────────────┬─────────────┐'));
        console.log(chalk.yellow('│ Package │ Discount │ Total Cost │  Time (hrs) │'));
        console.log(chalk.yellow('├─────────┼──────────┼────────────┼─────────────┤'));

        packages.forEach(pkg => {
            const timeStr = pkg.deliveryTime.toFixed(2);
            console.log(
                chalk.yellow('│') +
                chalk.white(` ${pkg.id.padEnd(7)} │`) +
                chalk.white(` ${pkg.discount.toString().padStart(8)} │`) +
                chalk.white(` ${pkg.totalCost.toString().padStart(10)} │`) +
                chalk.white(` ${timeStr.toString().padStart(11)} │`)
            );
        });

        console.log(chalk.yellow('└─────────┴──────────┴────────────┴─────────────┘\n'));

        // Also show in the format expected by the problem
        console.log(chalk.gray('Output format:'));
        const output = packages
            .map(p => {
                const time = Math.floor(p.deliveryTime * 100) / 100;
                return `${p.id} ${Math.round(p.discount)} ${Math.round(p.totalCost)} ${time.toFixed(2)}`;
            })
            .join(' ');
        console.log(chalk.white.bold(output + '\n'));
    }

    private async askToContinue(): Promise<void> {
        const { continue: shouldContinue } = await this.promptUser([
            {
                name: 'continue',
                description: chalk.cyan('\nDo you want to perform another calculation? (y/n)'),
                type: 'string',
                required: true,
                pattern: /^[ynYN]$/,
                message: 'Please enter y or n'
            }
        ]);

        if (shouldContinue.toLowerCase() === 'n') {
            console.log(chalk.green('\nThank you for using Courier Service Estimator. Goodbye! 👋\n'));
            process.exit(0);
        }

        console.log('\n' + '='.repeat(50) + '\n');
    }

    private async promptUser(schema: any[]): Promise<any> {
        return new Promise((resolve, reject) => {
            prompt.get(schema, (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    }
}