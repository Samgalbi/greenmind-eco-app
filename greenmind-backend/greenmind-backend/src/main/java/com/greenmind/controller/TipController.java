package com.greenmind.controller;

import com.greenmind.dto.TipRequest;
import com.greenmind.dto.TipResponse;
import com.greenmind.service.AdminService;
import com.greenmind.service.TipService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tips")
@RequiredArgsConstructor
public class TipController {

    private final TipService tipService;
    private final AdminService adminService;

    @GetMapping
    public ResponseEntity<List<TipResponse>> getAllTips() {
        return ResponseEntity.ok(tipService.getAllTips());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TipResponse> getTipById(@PathVariable Long id) {
        return ResponseEntity.ok(tipService.getTipById(id));
    }

    @PostMapping
    public ResponseEntity<TipResponse> createTip(@Valid @RequestBody TipRequest request) {
        adminService.ensureAdmin();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(tipService.createTip(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TipResponse> updateTip(
            @PathVariable Long id,
            @Valid @RequestBody TipRequest request) {
        adminService.ensureAdmin();
        return ResponseEntity.ok(tipService.updateTip(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTip(@PathVariable Long id) {
        adminService.ensureAdmin();
        tipService.deleteTip(id);
        return ResponseEntity.noContent().build();
    }
}

