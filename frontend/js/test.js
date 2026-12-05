//Code stolen from: https://brightsec.com/blog/unit-testing-javascript/#DYI-testing

function it(desc, fn) {
    try {
        fn();
        console.log("✓ " + desc);
    } catch (error) {
        console.log("✗ " + desc);
        console.error(error);
    }
}

function assert(isTrue) {
    if (!isTrue) {
        throw new Error("Assertion failed");
    }
}
