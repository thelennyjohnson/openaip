// Makes three throwaway wallets for trying payments on Base Sepolia (test network, no real money).
import { writeFile } from "node:fs/promises";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

const make = () => { const key = generatePrivateKey(); return { key, address: privateKeyToAccount(key).address }; };
const owner = make(), gas = make(), buyer = make();
const text = `# TEST ONLY. Never send real money to these. Never commit or share this file.
OWNER_ADDRESS=${owner.address}
OWNER_KEY=${owner.key}
GAS_ADDRESS=${gas.address}
GAS_KEY=${gas.key}
BUYER_ADDRESS=${buyer.address}
BUYER_KEY=${buyer.key}
`;
try { await writeFile("test-wallets.txt", text, { flag: "wx" }); }
catch { console.log("test-wallets.txt already exists. Delete it yourself if you want new wallets."); process.exit(1); }
console.log(`Saved to test-wallets.txt\n\nOwner (receives):  ${owner.address}\nGas (pays fees):   ${gas.address}   <- send it test ETH\nBuyer (pays):      ${buyer.address}   <- send it test USDC`);
