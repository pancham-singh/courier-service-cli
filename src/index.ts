import chalk from 'chalk';
import { Package } from './entities/Package.entity';
import {InputValidator} from "./validators/Input.validator";
import { DeliveryCostCalculator } from './utils/DeliveryCostCalculator';
import { TimeEstimator } from './utils/TimeEstimator';
import { InteractiveCLI } from './cli';

function main(): void {
    const cli = new InteractiveCLI();
    cli.start().catch(error => {
        console.error(chalk.red(`Error: ${error.message}`));
        process.exit(1);
    });
}

// Run main function if called directly
if (require.main === module) {
    main();
}

export {
    Package,
    DeliveryCostCalculator,
    TimeEstimator,
    InputValidator,
    InteractiveCLI
};