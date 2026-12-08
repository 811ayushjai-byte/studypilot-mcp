import { Module } from '@nitrostack/core';
import { PizzazService } from './pizzaz.service.js';
import { PizzazTools } from './pizzaz.tools.js';

@Module({
    name: 'studypilot',
    description: 'AI Study Planner, Exam Schedule, and Quiz Assistant',
    controllers: [PizzazTools],
    providers: [PizzazService],
})
export class PizzazModule {}