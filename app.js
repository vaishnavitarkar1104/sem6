const contractAddress = "0xb81818319fB6b7260Ae107E9E4E46bc028298bCd"; // Replace with your deployed contract address
const contractABI = [
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_description",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_fileHash",
				"type": "string"
			}
		],
		"name": "addEvidence",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "description",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "fileHash",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "owner",
				"type": "address"
			}
		],
		"name": "EvidenceAdded",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "evidenceCount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "evidences",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "description",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "fileHash",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "owner",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "getEvidence",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

let web3;
let contract;
let userAccount;

// Connect to MetaMask
async function connectMetaMask() {
    if (typeof window.ethereum !== "undefined") {
		web3 = new Web3(window.ethereum);
		window.ethereum.enable().then((accounts) => {
			console.log("MetaMask connected");
			userAccount = accounts[0]; // Assign the first connected account
			console.log("Connected Wallet Address:", userAccount);
			contract = new web3.eth.Contract(contractABI, contractAddress);
		});
	} else {
		alert("Please install MetaMask to interact with the contract.");
	}
	
}

async function handleFileSelect() {
    const fileInput = document.getElementById('mediaFile');
    const file = fileInput.files[0];
    if (!file) return;

    const hash = await calculateSHA256(file);
    document.getElementById('fileHash').value = hash;
    //showEncryptedHash(); // Reuse the preview logic
}

async function calculateSHA256(file) {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}


// Add Evidence
async function addEvidence() {
	let txHash;

	const description = document.getElementById("evidenceDescription").value;
	const rawFileHash = document.getElementById("fileHash").value;

	if (!description || !rawFileHash) {
		alert("Please fill all fields.");
		return;
	}

	const encryptedHash = await hashToSHA256(rawFileHash); // Hashing the value

	try {
		await contract.methods.addEvidence(description, encryptedHash)
			.send({ from: userAccount })
			.on("transactionHash", async (hash) => {
				// alert("Evidence added! Tx Hash: " + hash);
				txHash = hash;
			})
			.on("receipt", async function (receipt) {
				const evidence = receipt.events.EvidenceAdded;
				console.log(evidence);
				const evidenceId = evidence.returnValues.id;
				const timestamp = evidence.returnValues.timestamp;

				const response = await fetch('http://localhost:3000/add-evidence', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({
						description: description,
						fileHash: encryptedHash,
						transaction: txHash, // optional, if you have it
						evidenceId: evidenceId,
						timestamp: timestamp
					})
				});
				if(response.ok){
					alert('Done successfully');
					return;
					window.location.reload();
				}
			})
	} catch (err) {
		alert("Transaction failed.");
		console.error(err);
	}
}

document.addEventListener('DOMContentLoaded', function () {
    connectMetaMask(); // Automatically trigger the function when the DOM is loaded
});

// Get Evidence Details
async function getEvidence() {

    const evidenceId = document.getElementById("evidenceId").value;
    if (!evidenceId) {
        alert("Enter a valid Evidence ID.");
        return;
    }

    const evidence = await contract.methods.getEvidence(evidenceId).call();
    document.getElementById("evidenceDetails").innerText =
        `ID: ${evidence[0]}\nDescription: ${evidence[1]}\nFile Hash: ${evidence[2]}\nTimestamp: ${new Date(evidence[3] * 1000)}\nOwner: ${evidence[4]}`;
}

async function hashToSHA256(input) {
	const encoder = new TextEncoder();
	const data = encoder.encode(input);
	const hashBuffer = await crypto.subtle.digest('SHA-256', data);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// async function showEncryptedHash() {
// 	const inputValue = document.getElementById("fileHash").value;
// 	const preview = document.getElementById("encryptedPreview");

// 	if (!inputValue) {
// 		preview.innerText = "";
// 		return;
// 	}

// 	try {
// 		const encrypted = await hashToSHA256(inputValue);
// 		preview.innerText = "Encrypted Hash (SHA-256): " + encrypted;
// 	} catch (err) {
// 		preview.innerText = "Error generating hash.";
// 		console.error(err);
// 	}
// }

// Add evidence route
// app.post('/add-evidence', async (req, res) => {
//     const { description, fileHash } = req.body;
//     const accounts = await web3.eth.getAccounts();
//     const sender = accounts[0];

//     try {
//         const tx = await contract.methods.addEvidence(description, fileHash).send({ from: sender });
        
//         const logEntry = `[${new Date().toISOString()}] Evidence Added: ID ${tx.events.EvidenceAdded.returnValues.id}, Hash: ${fileHash}, Owner: ${sender}\n`;
        
//         // Append log to a file
//         fs.appendFile('./logs/evidence.log', logEntry, (err) => {
//             if (err) throw err;
//         });

//         res.status(200).json({ message: "Evidence added and logged successfully", tx });
//     } catch (err) {
//         console.error("Transaction Error:", err);
//         res.status(500).json({ error: "Failed to add evidence" });
//     }
// });