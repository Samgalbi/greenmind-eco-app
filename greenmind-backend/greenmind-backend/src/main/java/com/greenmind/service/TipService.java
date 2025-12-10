package com.greenmind.service;

import com.greenmind.dto.CategoryResponse;
import com.greenmind.dto.TipRequest;
import com.greenmind.dto.TipResponse;
import com.greenmind.exception.NotFoundException;
import com.greenmind.model.Category;
import com.greenmind.model.Tip;
import com.greenmind.repository.CategoryRepository;
import com.greenmind.repository.TipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TipService {

    private final TipRepository tipRepository;
    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<TipResponse> getAllTips() {
        return tipRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TipResponse getTipById(Long id) {
        Tip tip = tipRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Tip not found with ID: " + id));
        return toResponse(tip);
    }

    @Transactional
    public TipResponse createTip(TipRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Category not found with ID: " + request.getCategoryId()));

        Tip tip = new Tip();
        tip.setTitle(request.getTitle());
        tip.setCategory(category);
        tip.setDescription(request.getDescription());
        tip.setLikes(0);

        tip = tipRepository.save(tip);
        return toResponse(tip);
    }

    @Transactional
    public TipResponse updateTip(Long id, TipRequest request) {
        Tip tip = tipRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Tip not found with ID: " + id));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Category not found with ID: " + request.getCategoryId()));

        tip.setTitle(request.getTitle());
        tip.setCategory(category);
        tip.setDescription(request.getDescription());
        // Keep existing likes count

        tip = tipRepository.save(tip);
        return toResponse(tip);
    }

    @Transactional
    public void deleteTip(Long id) {
        Tip tip = tipRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Tip not found with ID: " + id));
        tipRepository.delete(tip);
    }

    private TipResponse toResponse(Tip tip) {
        return TipResponse.builder()
                .id(tip.getId())
                .title(tip.getTitle())
                .category(CategoryResponse.builder()
                        .id(tip.getCategory().getId())
                        .name(tip.getCategory().getName())
                        .build())
                .description(tip.getDescription())
                .likes(tip.getLikes())
                .createdAt(tip.getCreatedAt())
                .build();
    }
}

