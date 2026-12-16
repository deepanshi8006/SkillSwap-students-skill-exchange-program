package com.skillswap.service;

import static com.skillswap.TestData.skill;
import static com.skillswap.TestData.swap;
import static com.skillswap.TestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.skillswap.dto.CreateSwapRequest;
import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.SkillLevel;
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
 * Unit tests for the swap rules. They use "mocks" (fake repositories), so no database is needed.
 * Run them with:  .\mvnw.cmd test
 */
@ExtendWith(MockitoExtension.class)
class SwapServiceTest {

    private static final long REQUESTER_ID = 1L;
    private static final long RECEIVER_ID = 2L;
    private static final long STRANGER_ID = 3L;
    private static final long REQUEST_ID = 10L;

    @Mock
    private ExchangeRequestRepository swapRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private UserSkillRepository userSkillRepository;
    @Mock
    private SwapMapper swapMapper;

    @InjectMocks
    private SwapService swapService;

    private final User requester = user(REQUESTER_ID, "Aarav");
    private final User receiver = user(RECEIVER_ID, "Priya");

    // ---------- helpers ----------

    private ExchangeRequest givenSwapWithStatus(SwapStatus status) {
        ExchangeRequest swap = swap(REQUEST_ID, requester, receiver, status);
        when(swapRepository.findDetailedById(REQUEST_ID)).thenReturn(Optional.of(swap));
        return swap;
    }

    private void givenSaveReturnsItsArgument() {
        when(swapRepository.saveAndFlush(any(ExchangeRequest.class))).thenAnswer(call -> call.getArgument(0));
    }

    private void givenBothUsersExist() {
        when(userRepository.findById(REQUESTER_ID)).thenReturn(Optional.of(requester));
        when(userRepository.findById(RECEIVER_ID)).thenReturn(Optional.of(receiver));
    }

    private void givenRequesterTeachesPython() {
        when(userSkillRepository.findByUserIdAndSkillIdAndType(REQUESTER_ID, 5L, SkillType.OFFERED))
                .thenReturn(Optional.of(new UserSkill(requester, skill(5L, "Python"), SkillType.OFFERED, SkillLevel.ADVANCED)));
    }

    private void givenReceiverTeachesGuitar() {
        when(userSkillRepository.findByUserIdAndSkillIdAndType(RECEIVER_ID, 6L, SkillType.OFFERED))
                .thenReturn(Optional.of(new UserSkill(receiver, skill(6L, "Guitar"), SkillType.OFFERED, SkillLevel.INTERMEDIATE)));
    }

    // ---------- accept / reject ----------

    @Test
    void receiverCanAcceptPendingRequest() {
        ExchangeRequest swap = givenSwapWithStatus(SwapStatus.PENDING);
        givenSaveReturnsItsArgument();

        swapService.applyAction(RECEIVER_ID, REQUEST_ID, SwapAction.ACCEPT);

        assertEquals(SwapStatus.ACCEPTED, swap.getStatus());
    }

    @Test
    void receiverCanDeclinePendingRequest() {
        ExchangeRequest swap = givenSwapWithStatus(SwapStatus.PENDING);
        givenSaveReturnsItsArgument();

        swapService.applyAction(RECEIVER_ID, REQUEST_ID, SwapAction.REJECT);

        assertEquals(SwapStatus.REJECTED, swap.getStatus());
    }

    @Test
    void requesterCannotAcceptTheirOwnRequest() {
        ExchangeRequest swap = givenSwapWithStatus(SwapStatus.PENDING);

        assertThrows(ForbiddenException.class,
                () -> swapService.applyAction(REQUESTER_ID, REQUEST_ID, SwapAction.ACCEPT));

        assertEquals(SwapStatus.PENDING, swap.getStatus());
        verify(swapRepository, never()).saveAndFlush(any());
    }

    @Test
    void requesterCannotDeclineTheirOwnRequest() {
        givenSwapWithStatus(SwapStatus.PENDING);

        assertThrows(ForbiddenException.class,
                () -> swapService.applyAction(REQUESTER_ID, REQUEST_ID, SwapAction.REJECT));
    }

    @Test
    void strangerCannotSeeOrAcceptSomeoneElsesRequest() {
        givenSwapWithStatus(SwapStatus.PENDING);

        assertThrows(ResourceNotFoundException.class,
                () -> swapService.applyAction(STRANGER_ID, REQUEST_ID, SwapAction.ACCEPT));
    }

    @Test
    void unknownRequestIsNotFound() {
        when(swapRepository.findDetailedById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> swapService.applyAction(RECEIVER_ID, 99L, SwapAction.ACCEPT));
    }

    @Test
    void cannotAcceptARequestThatIsNotPending() {
        ExchangeRequest swap = givenSwapWithStatus(SwapStatus.ACCEPTED);

        assertThrows(ConflictException.class,
                () -> swapService.applyAction(RECEIVER_ID, REQUEST_ID, SwapAction.ACCEPT));

        assertEquals(SwapStatus.ACCEPTED, swap.getStatus());
        verify(swapRepository, never()).saveAndFlush(any());
    }

    // ---------- cancel ----------

    @Test
    void requesterCanCancelPendingRequest() {
        ExchangeRequest swap = givenSwapWithStatus(SwapStatus.PENDING);
        givenSaveReturnsItsArgument();

        swapService.applyAction(REQUESTER_ID, REQUEST_ID, SwapAction.CANCEL);

        assertEquals(SwapStatus.CANCELLED, swap.getStatus());
    }

    @Test
    void receiverCannotCancelTheRequest() {
        givenSwapWithStatus(SwapStatus.PENDING);

        assertThrows(ForbiddenException.class,
                () -> swapService.applyAction(RECEIVER_ID, REQUEST_ID, SwapAction.CANCEL));
    }

    @Test
    void cannotCancelACompletedSwap() {
        givenSwapWithStatus(SwapStatus.COMPLETED);

        assertThrows(ConflictException.class,
                () -> swapService.applyAction(REQUESTER_ID, REQUEST_ID, SwapAction.CANCEL));
    }

    // ---------- complete ----------

    @ParameterizedTest
    @ValueSource(longs = {REQUESTER_ID, RECEIVER_ID})
    void eitherStudentCanCompleteAnAcceptedSwap(long userId) {
        ExchangeRequest swap = givenSwapWithStatus(SwapStatus.ACCEPTED);
        givenSaveReturnsItsArgument();

        swapService.applyAction(userId, REQUEST_ID, SwapAction.COMPLETE);

        assertEquals(SwapStatus.COMPLETED, swap.getStatus());
    }

    @Test
    void cannotCompleteAPendingRequest() {
        givenSwapWithStatus(SwapStatus.PENDING);

        assertThrows(ConflictException.class,
                () -> swapService.applyAction(RECEIVER_ID, REQUEST_ID, SwapAction.COMPLETE));
    }

    @Test
    void strangerCannotCompleteASwap() {
        givenSwapWithStatus(SwapStatus.ACCEPTED);

        assertThrows(ResourceNotFoundException.class,
                () -> swapService.applyAction(STRANGER_ID, REQUEST_ID, SwapAction.COMPLETE));
    }

    // ---------- creating requests ----------

    @Test
    void cannotSendARequestToYourself() {
        CreateSwapRequest request = new CreateSwapRequest(REQUESTER_ID, 5L, 6L, "Hi");

        assertThrows(BadRequestException.class, () -> swapService.create(REQUESTER_ID, request));

        verify(swapRepository, never()).save(any());
    }

    @Test
    void unknownReceiverIsNotFound() {
        when(userRepository.findById(REQUESTER_ID)).thenReturn(Optional.of(requester));
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> swapService.create(REQUESTER_ID, new CreateSwapRequest(99L, 5L, 6L, "Hi")));
    }

    @Test
    void cannotOfferASkillYouDoNotTeach() {
        givenBothUsersExist();
        when(userSkillRepository.findByUserIdAndSkillIdAndType(REQUESTER_ID, 5L, SkillType.OFFERED))
                .thenReturn(Optional.empty());

        assertThrows(BadRequestException.class,
                () -> swapService.create(REQUESTER_ID, new CreateSwapRequest(RECEIVER_ID, 5L, 6L, "Hi")));
    }

    @Test
    void cannotRequestASkillTheOtherStudentDoesNotTeach() {
        givenBothUsersExist();
        givenRequesterTeachesPython();
        when(userSkillRepository.findByUserIdAndSkillIdAndType(RECEIVER_ID, 6L, SkillType.OFFERED))
                .thenReturn(Optional.empty());

        assertThrows(BadRequestException.class,
                () -> swapService.create(REQUESTER_ID, new CreateSwapRequest(RECEIVER_ID, 5L, 6L, "Hi")));
    }

    @Test
    void duplicatePendingRequestIsRejected() {
        givenBothUsersExist();
        givenRequesterTeachesPython();
        givenReceiverTeachesGuitar();
        when(swapRepository.existsByRequesterIdAndReceiverIdAndOfferedSkillIdAndRequestedSkillIdAndStatus(
                REQUESTER_ID, RECEIVER_ID, 5L, 6L, SwapStatus.PENDING)).thenReturn(true);

        assertThrows(ConflictException.class,
                () -> swapService.create(REQUESTER_ID, new CreateSwapRequest(RECEIVER_ID, 5L, 6L, "Hi")));

        verify(swapRepository, never()).save(any());
    }

    @Test
    void validRequestIsSavedAsPendingWithATrimmedMessage() {
        givenBothUsersExist();
        givenRequesterTeachesPython();
        givenReceiverTeachesGuitar();
        when(swapRepository.existsByRequesterIdAndReceiverIdAndOfferedSkillIdAndRequestedSkillIdAndStatus(
                REQUESTER_ID, RECEIVER_ID, 5L, 6L, SwapStatus.PENDING)).thenReturn(false);
        when(swapRepository.save(any(ExchangeRequest.class))).thenAnswer(call -> call.getArgument(0));

        swapService.create(REQUESTER_ID, new CreateSwapRequest(RECEIVER_ID, 5L, 6L, "  Hello there  "));

        ArgumentCaptor<ExchangeRequest> captor = ArgumentCaptor.forClass(ExchangeRequest.class);
        verify(swapRepository).save(captor.capture());
        ExchangeRequest saved = captor.getValue();
        assertEquals(SwapStatus.PENDING, saved.getStatus());
        assertEquals("Hello there", saved.getMessage());
        assertEquals(requester, saved.getRequester());
        assertEquals(receiver, saved.getReceiver());
    }
}
