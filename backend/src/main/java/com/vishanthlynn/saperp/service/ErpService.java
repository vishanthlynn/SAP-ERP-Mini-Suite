package com.vishanthlynn.saperp.service;

import com.vishanthlynn.saperp.model.*;
import com.vishanthlynn.saperp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional
public class ErpService {

    @Autowired private InventoryItemRepository inventoryRepository;
    @Autowired private SalesOrderRepository salesRepository;
    @Autowired private ProcurementLogRepository procurementRepository;
    @Autowired private FinanceTransactionRepository financeRepository;

    // --- INVENTORY MASTER ---
    public InventoryItem createInventoryItem(InventoryItem item) {
        if (item.getItemCode() == null) {
            item.setItemCode("SKU-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
        }
        return inventoryRepository.save(item);
    }

    public List<InventoryItem> getAllInventory() {
        return inventoryRepository.findAll();
    }

    // --- INTEGRATED SALES WORKFLOW ---
    public SalesOrder processSalesOrder(SalesOrder order) {
        InventoryItem item = inventoryRepository.findById(order.getInventoryItem().getId())
                .orElseThrow(() -> new RuntimeException("Item not found in inventory"));

        if (item.getStockBalance() < order.getQuantity()) {
            throw new RuntimeException("Out of stock! Only " + item.getStockBalance() + " units available.");
        }

        // 1. Deduct Stock Level
        item.setStockBalance(item.getStockBalance() - order.getQuantity());
        inventoryRepository.save(item);

        // 2. Save Sales Order
        order.setOrderNumber("SAL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setInventoryItem(item);
        order.setUnitPrice(item.getUnitPrice()); // lock in price
        order.setTotalAmount(order.getQuantity() * item.getUnitPrice());
        SalesOrder savedOrder = salesRepository.save(order);

        // 3. Double-Entry Accounting Journal Posting
        String journalCode = "JV-SAL-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        Double totalAmt = order.getTotalAmount();
        
        // Debit: Cash (Cash asset increases)
        financeRepository.save(new FinanceTransaction(null, journalCode, "CASH", "DEBIT", totalAmt, "Sales Revenue - Order " + order.getOrderNumber(), null));
        // Credit: Revenue (Sales revenue increases)
        financeRepository.save(new FinanceTransaction(null, journalCode, "REVENUE", "CREDIT", totalAmt, "Sales Revenue - Order " + order.getOrderNumber(), null));

        // Cost of Goods Sold (COGS)
        Double standardCost = item.getUnitPrice() * 0.6; // assume 60% standard product cost markup
        Double cogsAmt = order.getQuantity() * standardCost;
        // Debit: Cost of Goods Sold (Expenses increase)
        financeRepository.save(new FinanceTransaction(null, journalCode, "COGS", "DEBIT", cogsAmt, "Cost of Goods Sold - Order " + order.getOrderNumber(), null));
        // Credit: Inventory (Inventory asset decreases)
        financeRepository.save(new FinanceTransaction(null, journalCode, "INVENTORY", "CREDIT", cogsAmt, "Inventory stock reduction - Order " + order.getOrderNumber(), null));

        return savedOrder;
    }

    public List<SalesOrder> getAllSalesOrders() {
        return salesRepository.findAll();
    }

    // --- INTEGRATED PROCUREMENT WORKFLOW ---
    public ProcurementLog processProcurement(ProcurementLog log) {
        InventoryItem item = inventoryRepository.findById(log.getInventoryItem().getId())
                .orElseThrow(() -> new RuntimeException("Item not found in inventory"));

        // 1. Add Stock Level
        item.setStockBalance(item.getStockBalance() + log.getQuantity());
        inventoryRepository.save(item);

        // 2. Save Procurement Log
        log.setPurchaseNumber("PUR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        log.setInventoryItem(item);
        log.setTotalAmount(log.getQuantity() * log.getUnitPrice());
        ProcurementLog savedLog = procurementRepository.save(log);

        // 3. Double-Entry Accounting Journal Posting
        String journalCode = "JV-PUR-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        Double totalAmt = log.getTotalAmount();

        // Debit: Inventory (Inventory assets increase)
        financeRepository.save(new FinanceTransaction(null, journalCode, "INVENTORY", "DEBIT", totalAmt, "Materials Purchased - Invoice " + log.getPurchaseNumber(), null));
        // Credit: Cash (Cash asset decreases)
        financeRepository.save(new FinanceTransaction(null, journalCode, "CASH", "CREDIT", totalAmt, "Supplier payment - Invoice " + log.getPurchaseNumber(), null));

        return savedLog;
    }

    public List<ProcurementLog> getAllProcurementLogs() {
        return procurementRepository.findAll();
    }

    // --- GENERAL LEDGER & REPORTING ---
    public List<FinanceTransaction> getAllTransactions() {
        return financeRepository.findAll();
    }

    public Map<String, Object> getFinancialSummary() {
        List<FinanceTransaction> txs = financeRepository.findAll();
        
        double cashDebits = 0;
        double cashCredits = 0;
        double inventoryDebits = 0;
        double inventoryCredits = 0;
        double totalRevenue = 0;
        double totalCOGS = 0;

        for (FinanceTransaction tx : txs) {
            String acc = tx.getAccountName();
            boolean isDebit = "DEBIT".equals(tx.getType());
            double amt = tx.getAmount();

            if ("CASH".equals(acc)) {
                if (isDebit) cashDebits += amt;
                else cashCredits += amt;
            } else if ("INVENTORY".equals(acc)) {
                if (isDebit) inventoryDebits += amt;
                else inventoryCredits += amt;
            } else if ("REVENUE".equals(acc)) {
                totalRevenue += amt; // credits increase revenue
            } else if ("COGS".equals(acc)) {
                totalCOGS += amt; // debits increase COGS
            }
        }

        double cashBalance = cashDebits - cashCredits;
        double inventoryValuation = inventoryDebits - inventoryCredits;
        double grossProfit = totalRevenue - totalCOGS;

        Map<String, Object> summary = new HashMap<>();
        summary.put("cashBalance", cashBalance);
        summary.put("inventoryValuation", inventoryValuation);
        summary.put("totalRevenue", totalRevenue);
        summary.put("totalCOGS", totalCOGS);
        summary.put("grossProfit", grossProfit);
        summary.put("transactionCount", txs.size());

        return summary;
    }
}
