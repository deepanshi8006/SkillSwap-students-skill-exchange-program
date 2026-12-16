package com.skillswap.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillswap.dto.CreateSwapRequest;
import com.skillswap.dto.SwapRequestResponse;
import com.skillswap.entity.SwapAction;
import com.skillswap.service.SwapService;

import jakarta.validation.Valid;

/** Exchange requests: send, list, accept, decline, cancel, complete. */
@RestController
@RequestMapping("/api/swaps")
public class SwapController {

    private final SwapService swapService;

    public SwapController(SwapService swapService) {
        this.swapService = swapService;
    }

    @GetMapping("/incoming")
    public List<SwapRequestResponse> incoming(@AuthenticationPrincipal Long userId) {
        return swapService.getIncoming(userId);
    }

    @GetMapping("/outgoing")
    public List<SwapRequestResponse> outgoing(@AuthenticationPrincipal Long userId) {
        return swapService.getOutgoing(userId);
    }

    @PostMapping
    public ResponseEntity<SwapRequestResponse> create(@AuthenticationPrincipal Long userId,
                                                      @Valid @RequestBody CreateSwapRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(swapService.create(userId, request));
    }

    @PutMapping("/{id}/accept")
    public SwapRequestResponse accept(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return swapService.applyAction(userId, id, SwapAction.ACCEPT);
    }

    @PutMapping("/{id}/reject")
    public SwapRequestResponse reject(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return swapService.applyAction(userId, id, SwapAction.REJECT);
    }

    @PutMapping("/{id}/cancel")
    public SwapRequestResponse cancel(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return swapService.applyAction(userId, id, SwapAction.CANCEL);
    }

    @PutMapping("/{id}/complete")
    public SwapRequestResponse complete(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return swapService.applyAction(userId, id, SwapAction.COMPLETE);
    }
}
