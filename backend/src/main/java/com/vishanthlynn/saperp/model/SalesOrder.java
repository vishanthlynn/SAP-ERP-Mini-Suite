package com.vishanthlynn.saperp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "sales_orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SalesOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String orderNumber;

    private String customerName;

    @ManyToOne
    @JoinColumn(name = "item_id", nullable = false)
    private InventoryItem inventoryItem;

    private Double quantity;
    private Double unitPrice;
    private Double totalAmount;
    private LocalDateTime orderDate;

    @PrePersist
    protected void onCreate() {
        orderDate = LocalDateTime.now();
        if (totalAmount == null && quantity != null && unitPrice != null) {
            totalAmount = quantity * unitPrice;
        }
    }
}
