package com.vishanthlynn.saperp.repository;

import com.vishanthlynn.saperp.model.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
}
