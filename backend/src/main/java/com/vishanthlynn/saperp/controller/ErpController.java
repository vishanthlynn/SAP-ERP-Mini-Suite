package com.vishanthlynn.saperp.controller;

import com.vishanthlynn.saperp.model.*;
import com.vishanthlynn.saperp.service.ErpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ErpController {

    @Autowired
    private ErpService erpService;

    // --- INVENTORY ---
    @GetMapping("/inventory")
    public ResponseEntity<List<InventoryItem>> getAllInventory() {
        return ResponseEntity.ok(erpService.getAllInventory());
    }

    @PostMapping("/inventory")
    public ResponseEntity<InventoryItem> createInventoryItem(@RequestBody InventoryItem item) {
        return ResponseEntity.ok(erpService.createInventoryItem(item));
    }

    // --- SALES ORDERS ---
    @GetMapping("/sales")
    public ResponseEntity<List<SalesOrder>> getAllSalesOrders() {
        return ResponseEntity.ok(erpService.getAllSalesOrders());
    }

    @PostMapping("/sales")
    public ResponseEntity<?> createSalesOrder(@RequestBody Map<String, Object> salesData) {
        try {
            Long itemId = Long.valueOf(salesData.get("itemId").toString());
            Double quantity = Double.valueOf(salesData.get("quantity").toString());
            String customer = salesData.get("customerName").toString();

            InventoryItem item = new InventoryItem(); item.setId(itemId);
            SalesOrder order = new SalesOrder();
            order.setInventoryItem(item);
            order.setQuantity(quantity);
            order.setCustomerName(customer);

            return ResponseEntity.ok(erpService.processSalesOrder(order));
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    // --- PROCUREMENT LOGS ---
    @GetMapping("/procurement")
    public ResponseEntity<List<ProcurementLog>> getAllProcurement() {
        return ResponseEntity.ok(erpService.getAllProcurementLogs());
    }

    @PostMapping("/procurement")
    public ResponseEntity<?> createProcurement(@RequestBody Map<String, Object> purchaseData) {
        try {
            Long itemId = Long.valueOf(purchaseData.get("itemId").toString());
            Double quantity = Double.valueOf(purchaseData.get("quantity").toString());
            Double unitPrice = Double.valueOf(purchaseData.get("unitPrice").toString());
            String vendor = purchaseData.get("vendorName").toString();

            InventoryItem item = new InventoryItem(); item.setId(itemId);
            ProcurementLog log = new ProcurementLog();
            log.setInventoryItem(item);
            log.setQuantity(quantity);
            log.setUnitPrice(unitPrice);
            log.setVendorName(vendor);

            return ResponseEntity.ok(erpService.processProcurement(log));
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    // --- FINANCIAL TRANSACTIONS ---
    @GetMapping("/finance/transactions")
    public ResponseEntity<List<FinanceTransaction>> getAllTransactions() {
        return ResponseEntity.ok(erpService.getAllTransactions());
    }

    @GetMapping("/finance/summary")
    public ResponseEntity<Map<String, Object>> getFinancialSummary() {
        return ResponseEntity.ok(erpService.getFinancialSummary());
    }
}
