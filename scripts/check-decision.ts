import { decideLot, SHORT_SIDE_MIN, shortSide } from "../src/lib/decide";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const passChecks = [
  { name: "Label present", result: "pass", required: true },
  { name: "Seal intact", result: "pass", required: true },
  { name: "Count matches", result: "pass", required: true },
];
const goodPhoto = [{ filename: "jar-face.jpg", width: 1800, height: 1200 }];

const clean = decideLot(passChecks, goodPhoto);
assert(clean.status === "pass", "clean lot should pass");
assert(clean.reasons.some((line) => line.includes(String(SHORT_SIDE_MIN))), "pass reason should cite 800");

const sealFail = decideLot(
  [
    { name: "Label present", result: "pass", required: true },
    { name: "Seal intact", result: "fail", required: true },
    { name: "Count matches", result: "pass", required: true },
    { name: "Carton print aligned", result: "fail", required: false },
  ],
  [{ filename: "lid-flap.jpg", width: 640, height: 900 }],
);
assert(sealFail.status === "fail", "bad lot should fail");
assert(sealFail.reasons.some((line) => line.includes("Seal intact")), "required fail should be named");
assert(!sealFail.reasons.some((line) => line.includes("Carton print aligned")), "optional fail must not fail the lot");
assert(sealFail.reasons.some((line) => line.includes("640px")), "short side should be cited");
assert(shortSide(640, 900) === 640, "short side is the smaller pixel count");

const naOk = decideLot(
  [{ name: "Seal intact", result: "na", required: true }],
  [{ filename: "square.jpg", width: 800, height: 800 }],
);
assert(naOk.status === "pass", "required n/a with an 800px square should pass");

const edge = decideLot(passChecks, [{ filename: "thin.jpg", width: 799, height: 4000 }]);
assert(edge.status === "fail", "799px short side should fail");

const square = decideLot(passChecks, [{ filename: "exact.jpg", width: 800, height: 1200 }]);
assert(square.status === "pass", "800px short side should pass");

const empty = decideLot([], goodPhoto);
assert(empty.status === "fail", "a lot with no checks should fail");

const noPhoto = decideLot(passChecks, []);
assert(noPhoto.status === "fail", "a lot with no photo should fail");

const oneShort = decideLot(passChecks, [
  { filename: "wide.jpg", width: 2000, height: 1600 },
  { filename: "crop.jpg", width: 500, height: 900 },
]);
assert(oneShort.status === "fail", "any short photo should fail the lot");

console.log("Decision checks passed.");
