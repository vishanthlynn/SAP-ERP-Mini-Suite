package com.vishanthlynn.saperp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "procurement_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProcurementLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String purchaseNumber;

    private String vendorName;

    @ManyToOne
    @JoinColumn(name = "item_id", nullable = false)
    private InventoryItem inventoryItem;

    private Double quantity;
    private Double unitPrice;
    private Double totalAmount;
    private LocalDateTime purchaseDate;

    @PrePersist
    protected void onCreate() {
        purchaseDate = LocalDateTime.now();
        if (totalAmount == null && quantity != null && unitPrice != null) {
            totalAmount = quantity * unitPrice;
        }
    }
}
