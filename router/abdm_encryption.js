const path = require("path");
const { execSync } = require("child_process");
const { writeFileSync, unlinkSync, readFile, promises } = require("fs");
let encrypt_Data={}
let decrypt_Data={}
let requester_Key_Material={}
const {
	getFideliusVersion,
	generateRandomUUID,
	ensureDirExists,
} = require("../generateRendomKey/fidelius-cli/examples/node/utils");
const fideliusVersion = getFideliusVersion();
const binPath = path.join(
	__dirname,
	`../generateRendomKey/fidelius-cli/examples/fidelius-cli-${fideliusVersion}/bin/fidelius-cli`
);
const execFideliusCli = (args) => {
	const execOptions = { encoding: "utf-8" };
	const fideliusCommand = `${binPath} ${args.join(" ")}`;

	const result = execSync(fideliusCommand, execOptions);
	try {
		return JSON.parse(result.replace(/(\r\n|\n|\r)/gm, ""));
	} catch (error) {
		console.error(
			`ERROR · execFideliusCli · Command: ${args.join(" ")}\n${result}`
		);
	}
};
const getEcdhKeyMaterial = () => {
	const result = execFideliusCli(["gkm"]);
	return result;
};

const writeParamsToFile = (...params) => {
	const fileContents = params.join("\n");
	const filePath = path.join(
		__dirname,
		"temp",
		`${generateRandomUUID()}.txt`
	);
	ensureDirExists(filePath);
	writeFileSync(filePath, fileContents);
	return filePath;
};

const removeFileAtPath = (filePath) => unlinkSync(filePath);

const encryptData = ({
	stringToEncrypt,
	senderNonce,
	requesterNonce,
	senderPrivateKey,
	requesterPublicKey,
}) => {
	const paramsFilePath = writeParamsToFile(
		"e",
		stringToEncrypt,
		senderNonce,
		requesterNonce,
		senderPrivateKey,
		requesterPublicKey
	);
	const result = execFideliusCli(["-f", paramsFilePath]);
	removeFileAtPath(paramsFilePath);
	return result;
};

const saneEncryptData = ({
	stringToEncrypt,
	senderNonce,
	requesterNonce,
	senderPrivateKey,
	requesterPublicKey,
}) => {
	const base64EncodedStringToEncrypt =
		Buffer.from(stringToEncrypt).toString("base64");
	const paramsFilePath = writeParamsToFile(
		"se",
		base64EncodedStringToEncrypt,
		senderNonce,
		requesterNonce,
		senderPrivateKey,
		requesterPublicKey
	);
	const result = execFideliusCli(["-f", paramsFilePath]);
	removeFileAtPath(paramsFilePath);
	return result;
};

const decryptData = ({
	encryptedData,
	requesterNonce,
	senderNonce,
	requesterPrivateKey,
	senderPublicKey,
}) => {
	const paramsFilePath = writeParamsToFile(
		"d",
		encryptedData,
		requesterNonce,
		senderNonce,
		requesterPrivateKey,
		senderPublicKey
	);
	const result = execFideliusCli(["-f", paramsFilePath]);
	removeFileAtPath(paramsFilePath);
	return result;
};

const runExample = ({ stringToEncrypt }) => {
	const requesterKeyMaterial = getEcdhKeyMaterial();
	const senderKeyMaterial = getEcdhKeyMaterial();
    requester_Key_Material={ requesterKeyMaterial, senderKeyMaterial }

	const encryptionResult = encryptData({
		stringToEncrypt,
		senderNonce: senderKeyMaterial.nonce,
		requesterNonce: requesterKeyMaterial.nonce,
		senderPrivateKey: senderKeyMaterial.privateKey,
		requesterPublicKey: requesterKeyMaterial.publicKey,
	});

	const encryptionWithX509PublicKeyResult = encryptData({
		stringToEncrypt,
		senderNonce: senderKeyMaterial.nonce,
		requesterNonce: requesterKeyMaterial.nonce,
		senderPrivateKey: senderKeyMaterial.privateKey,
		requesterPublicKey: requesterKeyMaterial.x509PublicKey,
	});
	console.log( encryptionResult)
    encrypt_Data={
		encryptedData: encryptionResult.encryptedData,
		encryptedDataWithX509PublicKey:
			encryptionWithX509PublicKeyResult.encryptedData,
	}
	

	const decryptionResult = decryptData({
		encryptedData: encryptionResult.encryptedData,
		requesterNonce: requesterKeyMaterial.nonce,
		senderNonce: senderKeyMaterial.nonce,
		requesterPrivateKey: requesterKeyMaterial.privateKey,
		senderPublicKey: senderKeyMaterial.publicKey,
	});

	const decryptionResultWithX509PublicKey = decryptData({
		encryptedData: encryptionResult.encryptedData,
		requesterNonce: requesterKeyMaterial.nonce,
		senderNonce: senderKeyMaterial.nonce,
		requesterPrivateKey: requesterKeyMaterial.privateKey,
		senderPublicKey: senderKeyMaterial.x509PublicKey,
	});
decrypt_Data={
    decryptedData: decryptionResult.decryptedData,
    decryptedDataWithX509PublicKey:
        decryptionResultWithX509PublicKey.decryptedData,
}
	
};
module.exports=(app)=>{
	app.get('/generate', (req, res)=>{
		const senderKeyMaterial = getEcdhKeyMaterial();
		res.json(senderKeyMaterial)
        // runExample({ stringToEncrypt: JSON.stringify(req.body) })
        // res.json({
        //    "requester_Key_Material":requester_Key_Material,
        //     "encryptData":encrypt_Data,
        //     "decryptData":decrypt_Data
        // })

    })
    app.post('/encryption', (req, res)=>{
		let stringToEncrypt=req.body.plainTextData
		const encryptionResult = encryptData({
			stringToEncrypt,
			senderNonce: req.body.senderNonce,
			requesterNonce: req.body.receiverNonce,
			senderPrivateKey: req.body.senderPrivateKey,
			requesterPublicKey: req.body.receiverPublicKey,
		});
		res.json(encryptionResult)
        // runExample({ stringToEncrypt: JSON.stringify(req.body) })
        // res.json({
        //    "requester_Key_Material":requester_Key_Material,
        //     "encryptData":encrypt_Data,
        //     "decryptData":decrypt_Data
        // })

    })
	app.post('/decrypt', (req, res)=>{
		const decryptionResult = decryptData({
			encryptedData: req.body.encryptedData,
			requesterNonce: req.body.receiverNonce,
			senderNonce: req.body.senderNonce,
			requesterPrivateKey: req.body.receiverPrivateKey,
			senderPublicKey: req.body.senderPublicKey,
		});
		console.log({
			encryptedData: req.body.encryptedData,
			requesterNonce: req.body.receiverNonce,
			senderNonce: req.body.senderNonce,
			requesterPrivateKey: req.body.receiverPrivateKey,
			senderPublicKey: req.body.senderPublicKey,
		}, decryptionResult)
		res.json(decryptionResult)
        // runExample({ stringToEncrypt: JSON.stringify(req.body) })
        // res.json({
        //    "requester_Key_Material":requester_Key_Material,
        //     "encryptData":encrypt_Data,
        //     "decryptData":decrypt_Data
        // })

    })
}

module.exports.encryptData=({
	stringToEncrypt,
	senderNonce,
	requesterNonce,
	senderPrivateKey,
	requesterPublicKey,
}) => {
	const paramsFilePath = writeParamsToFile(
		"e",
		stringToEncrypt,
		senderNonce,
		requesterNonce,
		senderPrivateKey,
		requesterPublicKey
	);
	const result = execFideliusCli(["-f", paramsFilePath]);
	removeFileAtPath(paramsFilePath);
	return result;
};