import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { User } from "./user.entity";

export const GetUser = createParamDecorator((_data, ctx: ExecutionContext): User => {
    console.log('decorator', ctx)
    const req = ctx.switchToHttp().getRequest();
    return req.user
});