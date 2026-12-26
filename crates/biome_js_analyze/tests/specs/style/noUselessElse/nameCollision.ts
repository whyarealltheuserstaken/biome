function collideTypeAlias(cond: boolean) {
    if (cond) {
        return;
    } else {
        type T = 1;
    }
    let value: T;
    return value;
}

function collideInterface(cond: boolean) {
    if (cond) {
        return;
    } else {
        interface T {
            value: number;
        }
    }
    let value: T;
    return value;
}

function uniqueTypeAlias(cond: boolean) {
    if (cond) {
        return;
    } else {
        type T = 1;
        let value: T;
        return value;
    }
}

type Outer = 0;
function collideOuterType(cond: boolean) {
    if (cond) {
        let value: Outer = 0;
        return value;
    } else {
        type Outer = 1;
    }
}
