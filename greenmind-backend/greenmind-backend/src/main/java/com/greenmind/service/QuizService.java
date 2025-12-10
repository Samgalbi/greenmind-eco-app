package com.greenmind.service;

import com.greenmind.dto.*;
import com.greenmind.exception.NotFoundException;
import com.greenmind.exception.ValidationException;
import com.greenmind.model.Category;
import com.greenmind.model.Question;
import com.greenmind.model.Quiz;
import com.greenmind.repository.CategoryRepository;
import com.greenmind.repository.QuestionRepository;
import com.greenmind.repository.QuizRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<QuizResponse> getAllQuizzes() {
        return quizRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public QuizResponse getQuizById(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Quiz not found with ID: " + id));
        return toResponse(quiz);
    }

    @Transactional
    public QuizResponse createQuiz(QuizRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Category not found with ID: " + request.getCategoryId()));

        validateQuizRequest(request);

        Quiz quiz = new Quiz();
        quiz.setTitle(request.getTitle());
        quiz.setCategory(category);
        quiz.setDifficulty(request.getDifficulty());
        quiz.setRewardPoints(request.getRewardPoints());
        quiz.setCo2Impact(request.getCo2Impact());

        final Quiz savedQuiz = quizRepository.save(quiz);

        // Create questions
        List<Question> questions = request.getQuestions().stream()
                .map(qReq -> createQuestion(savedQuiz, qReq))
                .collect(Collectors.toList());

        questionRepository.saveAll(questions);
        savedQuiz.getQuestions().addAll(questions);

        return toResponse(savedQuiz);
    }

    @Transactional
    public QuizResponse updateQuiz(Long id, QuizRequest request) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Quiz not found with ID: " + id));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Category not found with ID: " + request.getCategoryId()));

        validateQuizRequest(request);

        // Update quiz fields
        quiz.setTitle(request.getTitle());
        quiz.setCategory(category);
        quiz.setDifficulty(request.getDifficulty());
        quiz.setRewardPoints(request.getRewardPoints());
        quiz.setCo2Impact(request.getCo2Impact());

        // Delete existing questions
        questionRepository.deleteAll(quiz.getQuestions());
        quiz.getQuestions().clear();

        // Create new questions
        final Quiz finalQuiz = quiz;
        List<Question> questions = request.getQuestions().stream()
                .map(qReq -> createQuestion(finalQuiz, qReq))
                .collect(Collectors.toList());

        questionRepository.saveAll(questions);
        finalQuiz.getQuestions().addAll(questions);

        Quiz updatedQuiz = quizRepository.save(finalQuiz);
        return toResponse(updatedQuiz);
    }

    @Transactional
    public void deleteQuiz(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Quiz not found with ID: " + id));
        quizRepository.delete(quiz);
    }

    private Question createQuestion(Quiz quiz, QuestionRequest request) {
        validateQuestionRequest(request);

        Question question = new Question();
        question.setQuiz(quiz);
        question.setContent(request.getContent());
        question.setResponses(request.getResponses());
        question.setCorrectResponse(request.getCorrectResponse());

        return question;
    }

    private void validateQuizRequest(QuizRequest request) {
        if (request.getQuestions() == null || request.getQuestions().isEmpty()) {
            throw new ValidationException("At least one question is required");
        }
        if (request.getQuestions().size() < 1) {
            throw new ValidationException("At least 1 question is required");
        }
        if (request.getRewardPoints() == null || request.getRewardPoints() < 0) {
            throw new ValidationException("Reward points must be 0 or greater");
        }
        if (request.getCo2Impact() == null || request.getCo2Impact() < 0) {
            throw new ValidationException("CO2 impact must be 0 or greater");
        }
    }

    private void validateQuestionRequest(QuestionRequest request) {
        if (request.getResponses() == null || request.getResponses().size() < 2) {
            throw new ValidationException("At least 2 responses are required per question");
        }
        if (request.getCorrectResponse() == null || request.getCorrectResponse().trim().isEmpty()) {
            throw new ValidationException("Correct response is required");
        }
        // Verify correct response is in the responses list
        if (!request.getResponses().contains(request.getCorrectResponse())) {
            throw new ValidationException("Correct response must be one of the provided responses");
        }
    }

    private QuizResponse toResponse(Quiz quiz) {
        return QuizResponse.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .category(CategoryResponse.builder()
                        .id(quiz.getCategory().getId())
                        .name(quiz.getCategory().getName())
                        .build())
                .difficulty(quiz.getDifficulty())
                .rewardPoints(quiz.getRewardPoints())
                .co2Impact(quiz.getCo2Impact())
                .createdAt(quiz.getCreatedAt())
                .questions(quiz.getQuestions().stream()
                        .map(this::questionToResponse)
                        .collect(Collectors.toList()))
                .build();
    }

    private QuestionResponse questionToResponse(Question question) {
        return QuestionResponse.builder()
                .id(question.getId())
                .content(question.getContent())
                .responses(question.getResponses())
                .correctResponse(question.getCorrectResponse())
                .build();
    }
}

