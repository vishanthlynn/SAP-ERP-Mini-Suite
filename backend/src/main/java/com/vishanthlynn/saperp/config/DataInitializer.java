package com.vishanthlynn.saperp.config;

import com.vishanthlynn.saperp.model.*;
import com.vishanthlynn.saperp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private InventoryItemRepository inventoryRepository;
    @Autowired private FinanceTransactionRepository financeRepository;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Inventory Master
        if (inventoryRepository.count() == 0) {
            InventoryItem laptop = inventoryRepository.save(new InventoryItem(null, "SKU-LAP001", "Enterprise ThinkPad L14", 20.0, 65000.0));
            InventoryItem monitor = inventoryRepository.save(new InventoryItem(null, "SKU-MON002", "4K Curved UltraWide Monitor 34\"", 40.0, 28000.0));
            InventoryItem keyboard = inventoryRepository.save(new InventoryItem(null, "SKU-KEY003", "Ergonomic Mechanical Keyboard", 80.0, 4500.0));

            System.out.println("Data Seeding (SAP ERP): Inventory catalog seeded!");

            // 2. Seed Initial Cash Reserve & Equity Injection to balance double-entry accounts
            if (financeRepository.count() == 0) {
                String journalCode = "JV-INI-00001";
                Double initialCash = 1500000.0; // 15 Lakh opening cash reserves
                
                // Debit: Cash asset increases by 15 Lakh
                financeRepository.save(new FinanceTransaction(null, journalCode, "CASH", "DEBIT", initialCash, "Opening Balance - Initial Capital Contribution", null));
                
                // Seed Opening Inventory Value
                Double totalInvValue = (20 * 65000.0) + (40 * 28000.0) + (80 * 4500.0); // 1300000 + 1120000 + 360000 = 2,780,000
                // Debit: Inventory asset of 27.8 Lakh
                financeRepository.save(new FinanceTransaction(null, journalCode, "INVENTORY", "DEBIT", totalInvValue, "Opening Balance - Initial Inventory Valuation", null));

                System.out.println("Data Seeding (SAP ERP): Initial journal entries posted!");
            }
        }
    }
}
