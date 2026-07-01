package com.vishanthlynn.saperp.repository;

import com.vishanthlynn.saperp.model.FinanceTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FinanceTransactionRepository extends JpaRepository<FinanceTransaction, Long> {
}
