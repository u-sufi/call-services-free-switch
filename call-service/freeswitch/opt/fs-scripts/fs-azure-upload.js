const path = require('path');

require('dotenv').config();

const {
  BlobServiceClient,
  StorageSharedKeyCredential,
} = require('@azure/storage-blob');
const fs = require('fs');
const fetch = require('node-fetch');

const [, , filePath] = process.argv;

if (!filePath) {
  console.error('Usage: node fs-azure-upload.js <filePath>');
  process.exit(1);
}

async function main() {
  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
  const apiSecret = process.env.BACKEND_SECRET_KEY;

  const containerName =
    process.env.AZURE_STORAGE_CONTAINER_NAME || 'call-recordings';
  const backendBaseUrl = process.env.BACKEND_BASE_URL;

  let blobServiceClient;

  // Prefer connection string (simple & recommended)
  if (connectionString) {
    blobServiceClient =
      BlobServiceClient.fromConnectionString(connectionString);
  }
  // Otherwise use accountName + accountKey
  else if (accountName && accountKey) {
    const sharedKeyCredential = new StorageSharedKeyCredential(
      accountName,
      accountKey
    );
    blobServiceClient = new BlobServiceClient(
      `https://${accountName}.blob.core.windows.net`,
      sharedKeyCredential
    );
  } else {
    throw new Error(
      'You must set either AZURE_STORAGE_CONNECTION_STRING OR (AZURE_STORAGE_ACCOUNT_NAME + AZURE_STORAGE_ACCOUNT_KEY)'
    );
  }

  const stat = fs.statSync(filePath);
  if (!stat.isFile()) {
    throw new Error(`File not found or not a file: ${filePath}`);
  }

  const containerClient = blobServiceClient.getContainerClient(containerName);
  await containerClient.createIfNotExists();

  const fileName = path.basename(filePath);
  const blockBlobClient = containerClient.getBlockBlobClient(fileName);

  const readStream = fs.createReadStream(filePath);

  console.log(`Uploading ${filePath} to Azure blob: ${fileName}`);
  await blockBlobClient.uploadStream(readStream, undefined, undefined, {
    blobHTTPHeaders: { blobContentType: 'audio/wav' },
  });

  const fileUrl = blockBlobClient.url;
  console.log(`Upload complete. Blob URL = ${fileUrl}`);

  // Notify backend
  if (backendBaseUrl) {
    const payload = { fileUrl, blobName: fileName };

    console.log(payload);

    console.log(`Notifying backend: ${backendBaseUrl}/fs/recording`);
    await fetch(`${backendBaseUrl}/fs/recording?api_secret=${apiSecret}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    console.log('Backend notified successfully');
  } else {
    console.warn('BACKEND_BASE_URL not set, skipping backend notification.');
  }
}

main().catch((err) => {
  console.error('Error in fs-azure-upload.js:', err);
  process.exit(1);
});
