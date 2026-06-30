// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ArcInvoiceReceiptRegistry {
    struct Receipt {
        bytes32 invoiceIdHash;
        address payer;
        address vendorWallet;
        address usdcToken;
        uint256 amount;
        bytes32 paymentTxHash;
        bytes32 reviewHash;
        address recorder;
        uint256 recordedAt;
    }

    address public owner;
    mapping(address => bool) public recorders;
    mapping(bytes32 => Receipt) private receipts;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event RecorderUpdated(address indexed recorder, bool allowed);
    event InvoiceReceiptRecorded(
        bytes32 indexed invoiceIdHash,
        address indexed payer,
        address indexed vendorWallet,
        address usdcToken,
        uint256 amount,
        bytes32 paymentTxHash,
        bytes32 reviewHash,
        address recorder,
        uint256 recordedAt
    );

    error NotOwner();
    error NotRecorder();
    error InvalidAddress();
    error InvalidAmount();
    error EmptyHash();
    error ReceiptAlreadyExists();
    error ReceiptNotFound();

    constructor() {
        owner = msg.sender;
        recorders[msg.sender] = true;
        emit OwnershipTransferred(address(0), msg.sender);
        emit RecorderUpdated(msg.sender, true);
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyRecorder() {
        if (!recorders[msg.sender]) revert NotRecorder();
        _;
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert InvalidAddress();

        address previousOwner = owner;
        owner = newOwner;
        emit OwnershipTransferred(previousOwner, newOwner);
    }

    function setRecorder(address recorder, bool allowed) external onlyOwner {
        if (recorder == address(0)) revert InvalidAddress();
        recorders[recorder] = allowed;
        emit RecorderUpdated(recorder, allowed);
    }

    function recordReceipt(
        bytes32 invoiceIdHash,
        address payer,
        address vendorWallet,
        address usdcToken,
        uint256 amount,
        bytes32 paymentTxHash,
        bytes32 reviewHash
    ) external onlyRecorder {
        if (invoiceIdHash == bytes32(0)) revert EmptyHash();
        if (paymentTxHash == bytes32(0)) revert EmptyHash();
        if (reviewHash == bytes32(0)) revert EmptyHash();
        if (payer == address(0) || vendorWallet == address(0) || usdcToken == address(0)) {
            revert InvalidAddress();
        }
        if (amount == 0) revert InvalidAmount();
        if (receipts[invoiceIdHash].recordedAt != 0) revert ReceiptAlreadyExists();

        receipts[invoiceIdHash] = Receipt({
            invoiceIdHash: invoiceIdHash,
            payer: payer,
            vendorWallet: vendorWallet,
            usdcToken: usdcToken,
            amount: amount,
            paymentTxHash: paymentTxHash,
            reviewHash: reviewHash,
            recorder: msg.sender,
            recordedAt: block.timestamp
        });

        emit InvoiceReceiptRecorded(
            invoiceIdHash,
            payer,
            vendorWallet,
            usdcToken,
            amount,
            paymentTxHash,
            reviewHash,
            msg.sender,
            block.timestamp
        );
    }

    function getReceipt(bytes32 invoiceIdHash) external view returns (Receipt memory) {
        Receipt memory receipt = receipts[invoiceIdHash];
        if (receipt.recordedAt == 0) revert ReceiptNotFound();
        return receipt;
    }

    function receiptExists(bytes32 invoiceIdHash) external view returns (bool) {
        return receipts[invoiceIdHash].recordedAt != 0;
    }
}
