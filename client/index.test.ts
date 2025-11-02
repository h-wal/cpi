import {test, expect} from "bun:test"
import { LiteSVM } from "litesvm"
import path from "node:path";
import assert from "node:assert/strict";
import {
	PublicKey,
	Transaction,
	SystemProgram,
	Keypair,
	LAMPORTS_PER_SOL,
	TransactionInstruction,
} from "@solana/web3.js";

test("one transfer", () => {
	const svm = new LiteSVM();
    const contractPubkey = PublicKey.unique(); // generate a random public key for testing
    svm.addProgramFromFile(contractPubkey, path.join(__dirname, "./count.so")) //add this contract to the corresponding public key for testing
	const payer = new Keypair();
	svm.airdrop(payer.publicKey, BigInt(LAMPORTS_PER_SOL));

	const dataAccount = new Keypair();
	const receiver = PublicKey.unique();
	const blockhash = svm.latestBlockhash();
	const transferLamports = LAMPORTS_PER_SOL;

	const ixs = [
		SystemProgram.createAccount({
			fromPubkey: payer.publicKey,
			newAccountPubkey: dataAccount.publicKey,
			space: 4,
			lamports: Number(svm.minimumBalanceForRentExemption(BigInt(4))),
			programId: contractPubkey
		}),
	];

	const tx = new Transaction();
	tx.recentBlockhash = blockhash;
	tx.feePayer = payer.publicKey;
	tx.add(...ixs);
	tx.sign(payer, dataAccount);
	svm.sendTransaction(tx);
	const balanceAfter = svm.getBalance(dataAccount.publicKey);
	expect(balanceAfter).toBe(svm.minimumBalanceForRentExemption(BigInt(4)));


	////

	const newAcc = svm.getAccount(dataAccount.publicKey);
	console.log(newAcc)


	function doubleIt(){
		const ix2 = new TransactionInstruction({
			keys: [
				{pubkey: dataAccount.publicKey, isSigner: false, isWritable: true},
			],
			programId: contractPubkey,
			data: Buffer.from(""),
		})

		const tx2 = new Transaction();
		tx2.recentBlockhash = svm.latestBlockhash();
		tx2.feePayer = payer.publicKey;
		tx2.add(ix2);
		tx2.sign(payer);
		svm.sendTransaction(tx2);
		svm.expireBlockhash();
	}

	doubleIt()
	doubleIt()
	doubleIt()


	////

	const newDataAcc = svm.getAccount(dataAccount.publicKey);
	console.log(newDataAcc)
	console.log(newDataAcc?.data)

});