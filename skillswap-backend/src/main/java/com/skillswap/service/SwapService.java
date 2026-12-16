package com.skillswap.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillswap.dto.CreateSwapRequest;
import com.skillswap.dto.SwapRequestResponse;
import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.SkillType;
import com.skillswap.entity.SwapAction;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;
import com.skillswap.entity.UserSkill;
import com.skillswap.exception.BadRequestException;
import com.skillswap.exception.ConflictException;
import com.skillswap.exception.ForbiddenException;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.mapper.SwapMapper;
import com.skillswap.repository.ExchangeRequestRepository;
import com.skillswap.repository.UserRepository;
import com.skillswap.repository.UserSkillRepository;

/**
 * All the rules about exchange requests live here, in the backend, so they cannot be skipped
 * by someone calling the API directly instead of using the React app.
 */
@Service
public class SwapService {

    private final ExchangeRequestRepository swapRepository;
    private final UserRepository userRepository;
    private final UserSkillRepository userSkillRepository;
    private final SwapMapper swapMapper;

    public SwapService(ExchangeRequestRepository swapRepository, UserRepository userRepository,
                       UserSkillRepository userSkillRepository, SwapMapper swapMapper) {
        this.swapRepository = swapRepository;
        this.userRepository = userRepository;
        this.userSkillRepository = userSkillRepository;
        this.swapMapper = swapMapper;
    }

    @Transactional(readOnly = true)
    public List<SwapRequestResponse> getIncoming(Long userId) {
        return swapMapper.toResponses(swapRepository.findIncoming(userId), userId);
    }

    @Transactional(readOnly = true)
    public List<SwapRequestResponse> getOutgoing(Long userId) {
        return swapMapper.toResponses(swapRepository.findOutgoing(userId), userId);
    }

    /** Send a new request. */
    @Transactional
    public SwapRequestResponse create(Long requesterId, CreateSwapRequest request) {
        if (requesterId.equals(request.receiverId())) {
            throw new BadRequestException("You cannot send a swap request to yourself.");
        }

        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        User receiver = userRepository.findById(request.receiverId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        // The skill I offer must really be in MY "can teach" list ...
        UserSkill offered = userSkillRepository
                .findByUserIdAndSkillIdAndType(requesterId, request.offeredSkillId(), SkillType.OFFERED)
                .orElseThrow(() -> new BadRequestException(
                        "You can only offer a skill from your own 'Can teach' list."));

        // ... and the skill I ask for must really be in THEIR "can teach" list
        UserSkill requested = userSkillRepository
                .findByUserIdAndSkillIdAndType(receiver.getId(), request.requestedSkillId(), SkillType.OFFERED)
                .orElseThrow(() -> new BadRequestException(
                        receiver.getName() + " does not teach that skill."));

        boolean duplicate = swapRepository
                .existsByRequesterIdAndReceiverIdAndOfferedSkillIdAndRequestedSkillIdAndStatus(
                        requesterId, receiver.getId(), request.offeredSkillId(), request.requestedSkillId(),
                        SwapStatus.PENDING);
        if (duplicate) {
            throw new ConflictException("You already have a pending request for this swap.");
        }

        ExchangeRequest saved = swapRepository.save(new ExchangeRequest(
                requester, receiver, offered.getSkill(), requested.getSkill(), request.message().trim()));

        return swapMapper.toResponse(saved, requesterId, false);
    }

    /**
     * Accept, reject, cancel or complete a request. The checks happen in this order:
     *  1. The request must exist and I must be one of its two students (otherwise "not found",
     *     so strangers cannot even tell whether a request exists).
     *  2. My role must be allowed to do this action (otherwise 403).
     *  3. The request must be in the right status for this action (otherwise 409).
     */
    @Transactional
    public SwapRequestResponse applyAction(Long userId, Long requestId, SwapAction action) {
        ExchangeRequest request = swapRepository.findDetailedById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        boolean isRequester = request.getRequester().getId().equals(userId);
        boolean isReceiver = request.getReceiver().getId().equals(userId);

        if (!isRequester && !isReceiver) {
            throw new ResourceNotFoundException("Request not found");
        }
        if (!action.isAllowedFor(isRequester, isReceiver)) {
            throw new ForbiddenException(action.getDeniedMessage());
        }
        if (request.getStatus() != action.getRequiredStatus()) {
            throw new ConflictException(action.getWrongStatusMessage());
        }

        request.setStatus(action.getResultingStatus());
        ExchangeRequest saved = swapRepository.saveAndFlush(request);
        return swapMapper.toResponse(saved, userId, false);
    }
}
