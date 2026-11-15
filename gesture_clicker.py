"""
Tony Stark PPT Gesture Controller (MediaPipe Hands Tasks API + OpenCV)
Department of EXTC, SIES GST — Applied Physics (FEC1021)
Author: Talha Shaikh (Nomad1331)

Controls (High-Sensitivity Flick & Spider-Man Horns Click Edition):
  1. RIGHT HAND (NAVIGATION):
     - Point Index Finger UP (☝️) for 1.0s to ARM/LOCK.
     - While Locked, flick/swipe LEFT  ⬅️ -> NEXT SLIDE (Right Arrow) [High Sensitivity].
     - While Locked, flick/swipe RIGHT ➡️ -> PREVIOUS SLIDE (Left Arrow) [High Sensitivity].
     - Auto-disarms after 1 action (1.0s cooldown) to prevent accidental double-slides.
  2. LEFT HAND (CLICK):
     - Flash Spider-Man / Rock-on Horns (🤟 or 🤘: Index + Pinky out, Middle + Ring down).
     - Fires Left Click immediately! Completely immune to accidental triggers while talking.
  3. HOTKEYS:
     - Press 's' : Toggle swipe direction (Swipe Left=Next vs Swipe Right=Next).
     - Press 'i' : Toggle hand assignment (Right=Nav vs Left=Nav).
     - Press 'q' or 'ESC' : Quit controller.
"""

import cv2
import time
import math
import ctypes
import os
import threading
import winsound
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

# ------------------------------------------------------------------------------
# 1. Native Windows Input Dispatcher (ctypes user32)
# ------------------------------------------------------------------------------
user32 = ctypes.windll.user32

VK_LEFT = 0x25
VK_RIGHT = 0x27
MOUSEEVENTF_LEFTDOWN = 0x0002
MOUSEEVENTF_LEFTUP = 0x0004

def press_key(vk_code):
    """Dispatches a single native keyboard key press and release."""
    user32.keybd_event(vk_code, 0, 0, 0)
    time.sleep(0.04)
    user32.keybd_event(vk_code, 0, 2, 0)

def mouse_click():
    """Dispatches a native left mouse click."""
    user32.mouse_event(MOUSEEVENTF_LEFTDOWN, 0, 0, 0, 0)
    time.sleep(0.04)
    user32.mouse_event(MOUSEEVENTF_LEFTUP, 0, 0, 0, 0)

def play_audio(freq=1200, duration=90):
    """Plays feedback beep in a background thread to prevent video frame drops."""
    threading.Thread(target=winsound.Beep, args=(freq, duration), daemon=True).start()

# ------------------------------------------------------------------------------
# 2. Hand Landmark Connections & Drawing Engine
# ------------------------------------------------------------------------------
HAND_CONNECTIONS = [
    # Thumb
    (0, 1), (1, 2), (2, 3), (3, 4),
    # Index finger
    (0, 5), (5, 6), (6, 7), (7, 8),
    # Middle finger
    (5, 9), (9, 10), (10, 11), (11, 12),
    # Ring finger
    (9, 13), (13, 14), (14, 15), (15, 16),
    # Pinky finger
    (13, 17), (17, 18), (18, 19), (19, 20),
    # Palm base connection
    (0, 17)
]

def draw_cyber_hand(frame, landmarks, hand_label="HAND", is_nav_hand=False,
                     is_locked=False, charge_pct=0.0, is_clicked=False):
    """
    Renders high-fps glowing cyberpunk skeletal lines & knuckle joints.
    Shows hand role labels, charging reticles, and 🤟 horns click indicators.
    """
    h, w, _ = frame.shape
    coords = [(int(lm.x * w), int(lm.y * h)) for lm in landmarks]

    # Theme colors
    if is_nav_hand:
        if is_locked:
            bone_color = (0, 255, 255)       # Electric Cyan / Yellow
            joint_color = (0, 220, 255)
        elif charge_pct > 0.0:
            bone_color = (0, 180, 255)       # Amber Gold while charging
            joint_color = (0, 140, 255)
        else:
            bone_color = (0, 255, 120)       # Neon Emerald Green
            joint_color = (0, 210, 80)
    else:  # CLICK HAND (LEFT)
        if is_clicked:
            bone_color = (255, 0, 255)       # Electric Magenta pulse
            joint_color = (255, 100, 255)
        else:
            bone_color = (255, 180, 50)       # Cyber Azure
            joint_color = (255, 150, 0)

    # 1. Draw glowing bone connections
    for start_idx, end_idx in HAND_CONNECTIONS:
        cv2.line(frame, coords[start_idx], coords[end_idx], (20, 20, 20), 4, cv2.LINE_AA)
        cv2.line(frame, coords[start_idx], coords[end_idx], bone_color, 2, cv2.LINE_AA)

    # 2. Draw joints (knuckles & fingertips)
    for i, pt in enumerate(coords):
        if i in (4, 8, 12, 16, 20):  # Fingertips
            cv2.circle(frame, pt, 6, joint_color, -1, cv2.LINE_AA)
            cv2.circle(frame, pt, 8, (255, 255, 255), 1, cv2.LINE_AA)
        else:
            cv2.circle(frame, pt, 4, joint_color, -1, cv2.LINE_AA)

    # 3. Hand Role Tag over Wrist
    wrist_pt = coords[0]
    cv2.putText(frame, hand_label, (wrist_pt[0] - 60, wrist_pt[1] + 25),
                cv2.FONT_HERSHEY_SIMPLEX, 0.45, bone_color, 2, cv2.LINE_AA)

    # 4. NAV HAND HUD: Dynamic Index Fingertip HUD (Landmark 8)
    if is_nav_hand:
        tip_pt = coords[8]
        if is_locked:
            reticle_r = 30
            cv2.circle(frame, tip_pt, reticle_r, (0, 255, 0), 2, cv2.LINE_AA)
            cv2.circle(frame, tip_pt, reticle_r + 6, (0, 255, 255), 1, cv2.LINE_AA)
            cv2.line(frame, (tip_pt[0] - 40, tip_pt[1]), (tip_pt[0] + 40, tip_pt[1]), (0, 255, 0), 1, cv2.LINE_AA)
            cv2.line(frame, (tip_pt[0], tip_pt[1] - 40), (tip_pt[0], tip_pt[1] + 40), (0, 255, 0), 1, cv2.LINE_AA)
            cv2.putText(frame, "[ ARMED / READY ]", (tip_pt[0] - 65, tip_pt[1] - 48),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2, cv2.LINE_AA)
        elif charge_pct > 0.0:
            arc_angle = int(360 * charge_pct)
            cv2.circle(frame, tip_pt, 26, (60, 60, 60), 2, cv2.LINE_AA)
            cv2.ellipse(frame, tip_pt, (26, 26), -90, 0, arc_angle, (0, 215, 255), 3, cv2.LINE_AA)
            charge_text = f"LOCKING: {charge_pct * 1.0:.1f}s / 1.0s"
            cv2.putText(frame, charge_text, (tip_pt[0] - 70, tip_pt[1] - 35),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 215, 255), 2, cv2.LINE_AA)

    # 5. CLICK HAND HUD: 🤟 Spidey Horns Indicator on Index (8) & Pinky (20)
    else:
        index_pt = coords[8]
        pinky_pt = coords[20]
        if is_clicked:
            # Pulsing magenta rings over Index and Pinky tips
            cv2.circle(frame, index_pt, 18, (255, 0, 255), -1, cv2.LINE_AA)
            cv2.circle(frame, pinky_pt, 18, (255, 0, 255), -1, cv2.LINE_AA)
            cv2.line(frame, index_pt, pinky_pt, (255, 255, 255), 2, cv2.LINE_AA)
            mid_x = (index_pt[0] + pinky_pt[0]) // 2
            mid_y = (index_pt[1] + pinky_pt[1]) // 2
            cv2.putText(frame, "CLICK! (🤟)", (mid_x - 45, mid_y - 20),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.65, (255, 0, 255), 2, cv2.LINE_AA)
        else:
            # Subtle connection line between horns tips
            cv2.line(frame, index_pt, pinky_pt, (255, 140, 0), 1, cv2.LINE_AA)

# ------------------------------------------------------------------------------
# 3. Geometric Gesture Helpers
# ------------------------------------------------------------------------------
def get_dist(p1, p2):
    """Euclidean distance between two normalized landmarks."""
    return math.hypot(p1.x - p2.x, p1.y - p2.y)

def is_index_pointing(landmarks):
    """
    Detects ☝️ Index Finger Pointing:
      - Index extended.
      - Middle, Ring, Pinky folded down.
      - Invariant to distance from camera via palm scale.
    """
    palm_scale = get_dist(landmarks[0], landmarks[9])
    if palm_scale < 0.01:
        return False

    idx_tip_dist = get_dist(landmarks[0], landmarks[8])
    idx_pip_dist = get_dist(landmarks[0], landmarks[6])
    is_index_ext = (idx_tip_dist > idx_pip_dist * 1.15) and ((idx_tip_dist / palm_scale) > 1.20)

    mid_tip_dist = get_dist(landmarks[0], landmarks[12])
    mid_pip_dist = get_dist(landmarks[0], landmarks[10])
    is_mid_folded = (mid_tip_dist < mid_pip_dist * 1.1) or ((mid_tip_dist / palm_scale) < 1.15)

    ring_tip_dist = get_dist(landmarks[0], landmarks[16])
    ring_pip_dist = get_dist(landmarks[0], landmarks[14])
    is_ring_folded = (ring_tip_dist < ring_pip_dist * 1.1) or ((ring_tip_dist / palm_scale) < 1.10)

    pinky_tip_dist = get_dist(landmarks[0], landmarks[20])
    pinky_pip_dist = get_dist(landmarks[0], landmarks[18])
    is_pinky_folded = (pinky_tip_dist < pinky_pip_dist * 1.1) or ((pinky_tip_dist / palm_scale) < 1.05)

    return is_index_ext and is_mid_folded and is_ring_folded and is_pinky_folded

def is_ily_or_horns_gesture(landmarks):
    """
    Detects 🤟 (Spider-Man / I Love You) or 🤘 (Rock Horns):
      - Index (8) is extended.
      - Pinky (20) is extended.
      - Middle (12) is folded down.
      - Ring (16) is folded down.
      - (Thumb can be extended 🤟 or folded 🤘 - works effortlessly both ways!).
    """
    palm_scale = get_dist(landmarks[0], landmarks[9])
    if palm_scale < 0.01:
        return False

    # Index extended
    idx_tip_dist = get_dist(landmarks[0], landmarks[8])
    idx_pip_dist = get_dist(landmarks[0], landmarks[6])
    is_idx_ext = (idx_tip_dist > idx_pip_dist * 1.15) and ((idx_tip_dist / palm_scale) > 1.15)

    # Pinky extended
    pinky_tip_dist = get_dist(landmarks[0], landmarks[20])
    pinky_pip_dist = get_dist(landmarks[0], landmarks[18])
    is_pinky_ext = (pinky_tip_dist > pinky_pip_dist * 1.15) and ((pinky_tip_dist / palm_scale) > 1.05)

    # Middle folded
    mid_tip_dist = get_dist(landmarks[0], landmarks[12])
    mid_pip_dist = get_dist(landmarks[0], landmarks[10])
    is_mid_folded = (mid_tip_dist < mid_pip_dist * 1.15) or ((mid_tip_dist / palm_scale) < 1.15)

    # Ring folded
    ring_tip_dist = get_dist(landmarks[0], landmarks[16])
    ring_pip_dist = get_dist(landmarks[0], landmarks[14])
    is_ring_folded = (ring_tip_dist < ring_pip_dist * 1.15) or ((ring_tip_dist / palm_scale) < 1.10)

    return is_idx_ext and is_pinky_ext and is_mid_folded and is_ring_folded

# ------------------------------------------------------------------------------
# 4. Main Gesture Controller Application
# ------------------------------------------------------------------------------
def main():
    model_path = os.path.join(os.path.dirname(__file__), "hand_landmarker.task")
    if not os.path.exists(model_path):
        model_path = r"I:\Career\quantum_project\hand_landmarker.task"

    print(f"[+] Loading MediaPipe HandLandmarker from: {model_path}")
    base_options = python.BaseOptions(model_asset_path=model_path)
    options = vision.HandLandmarkerOptions(
        base_options=base_options,
        num_hands=2,
        min_hand_detection_confidence=0.55,
        min_hand_presence_confidence=0.55,
        min_tracking_confidence=0.55,
        running_mode=vision.RunningMode.VIDEO
    )
    detector = vision.HandLandmarker.create_from_options(options)

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[-] Error: Could not open webcam.")
        return

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    # Configuration:
    # Right Hand = Navigation, Left Hand = Click
    # Inverted Swipes = True (Swipe Left = Next Slide, Swipe Right = Prev Slide)
    invert_hands = False
    invert_swipe = True

    print("=" * 68)
    print("   TONY STARK PPT CONTROLLER (HIGH-SENSITIVITY & 🤟 HORNS EDITION)")
    print("=" * 68)
    print("  [RIGHT HAND: NAV]   : Hold Index (☝️) 1.0s to ARM")
    print("                        ⬅️  Flick/Swipe LEFT  --> NEXT SLIDE (Right Arrow)")
    print("                        ➡️  Flick/Swipe RIGHT --> PREV SLIDE (Left Arrow)")
    print("  [LEFT HAND: CLICK]  : Flash 🤟 / 🤘 Horns  --> LEFT CLICK DIRECTLY")
    print("  [HOTKEYS]           : 's' = Toggle swipe direction | 'i' = Swap hands | 'q' = Quit")
    print("=" * 68)

    HOLD_REQUIRED_SEC = 1.0
    LOCK_TIMEOUT_SEC = 5.0
    COOLDOWN_SEC = 0.95
    CLICK_COOLDOWN_SEC = 0.55

    hold_start_time = None
    is_locked = False
    lock_expires_at = 0.0
    lock_anchor_x = None
    cooldown_until = 0.0
    click_cooldown_until = 0.0

    last_action_text = "STANDBY: HOLD RIGHT INDEX ☝️ 1.0s TO LOCK | FLASH 🤟 ON LEFT TO CLICK"
    last_action_color = (180, 180, 180)

    motion_history = []
    last_timestamp_ms = 0
    was_clicked = False

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        now = time.time()
        # Flip frame horizontally for natural mirror selfie view
        frame = cv2.flip(frame, 1)
        h, w, _ = frame.shape

        frame_timestamp_ms = max(int(now * 1000), last_timestamp_ms + 1)
        last_timestamp_ms = frame_timestamp_ms

        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
        result = detector.detect_for_video(mp_image, frame_timestamp_ms)

        in_cooldown = now < cooldown_until
        remaining_cd = max(0.0, cooldown_until - now)

        # Check lock timeout
        if is_locked and now > lock_expires_at:
            is_locked = False
            lock_anchor_x = None
            last_action_text = "LOCK TIMED OUT (DISARMED)"
            last_action_color = (140, 140, 140)
            play_audio(600, 100)

        # Separate hands: Hand on Left of screen vs Hand on Right of screen
        left_screen_hand = None
        right_screen_hand = None

        if result.hand_landmarks and len(result.hand_landmarks) > 0:
            if len(result.hand_landmarks) == 1:
                lms = result.hand_landmarks[0]
                if lms[0].x < 0.50:
                    left_screen_hand = lms
                else:
                    right_screen_hand = lms
            else:
                hands_by_x = sorted(result.hand_landmarks, key=lambda lms: lms[0].x)
                left_screen_hand = hands_by_x[0]
                right_screen_hand = hands_by_x[1]

        # Map roles based on invert_hands flag
        if invert_hands:
            nav_landmarks = left_screen_hand
            click_landmarks = right_screen_hand
            nav_label = "LEFT HAND (NAV // SLIDE)"
            click_label = "RIGHT HAND (CLICK // 🤟)"
        else:
            nav_landmarks = right_screen_hand
            click_landmarks = left_screen_hand
            nav_label = "RIGHT HAND (NAV // SLIDE)"
            click_label = "LEFT HAND (CLICK // 🤟)"

        # -------------------------------------------------------------
        # Gesture Processing
        # -------------------------------------------------------------
        pointing_detected = False
        charge_pct = 0.0
        is_clicked = False

        # 1. CLICK HAND (LEFT HAND): 🤟 / 🤘 HORNS FIRES DIRECTLY (NO LOCK REQUIRED!)
        if click_landmarks is not None:
            is_clicked = is_ily_or_horns_gesture(click_landmarks)
            if is_clicked and not was_clicked and now >= click_cooldown_until:
                print(">>> [TRIGGER] LEFT CLICK EXECUTED (🤟 Horns)! <<<")
                mouse_click()
                play_audio(1900, 90)
                last_action_text = "ACTION: LEFT CLICK TRIGGERED (🤟 HORNS)"
                last_action_color = (255, 0, 255)
                click_cooldown_until = now + CLICK_COOLDOWN_SEC

                # If system was locked, disarm after click
                if is_locked:
                    is_locked = False
                    lock_anchor_x = None
                    cooldown_until = now + COOLDOWN_SEC
                    motion_history.clear()
            was_clicked = is_clicked
        else:
            was_clicked = False

        # 2. NAV HAND (RIGHT HAND): HOLD INDEX 1.0s TO LOCK -> HIGH-SENSITIVITY FLICK
        if nav_landmarks is not None and not in_cooldown:
            if not is_locked:
                if is_index_pointing(nav_landmarks):
                    pointing_detected = True
                    if hold_start_time is None:
                        hold_start_time = now
                    elapsed = now - hold_start_time
                    charge_pct = min(1.0, elapsed / HOLD_REQUIRED_SEC)

                    if elapsed >= HOLD_REQUIRED_SEC:
                        is_locked = True
                        hold_start_time = None
                        charge_pct = 0.0
                        lock_expires_at = now + LOCK_TIMEOUT_SEC
                        lock_anchor_x = nav_landmarks[9].x
                        motion_history = [(now, lock_anchor_x)]
                        play_audio(1500, 130)
                        last_action_text = ">>> ARMED! FLICK LEFT (NEXT) OR RIGHT (PREV) <<<"
                        last_action_color = (0, 255, 0)
                        print("[HUD] *** SYSTEM ARMED (1.0s Hold Complete) ***")
                else:
                    hold_start_time = None
                    charge_pct = 0.0
            else:
                # While locked: Detect Slide & High-Speed Wrist Flick
                curr_x = nav_landmarks[9].x
                motion_history.append((now, curr_x))
                # Keep last 0.30s of motion
                motion_history = [(t, x) for (t, x) in motion_history if now - t <= 0.30]

                # Displacement from lock anchor (lowered from 0.08 to 0.045 for effortless trigger)
                disp_from_lock = (curr_x - lock_anchor_x) if lock_anchor_x is not None else 0.0

                # Calculate flick velocity across recent 60ms-250ms window
                flick_dx = 0.0
                flick_speed = 0.0
                if len(motion_history) >= 2:
                    for t_prev, x_prev in motion_history[:-1]:
                        dt_sample = now - t_prev
                        if 0.05 <= dt_sample <= 0.25:
                            dx_sample = curr_x - x_prev
                            if abs(dx_sample) > abs(flick_dx):
                                flick_dx = dx_sample
                                flick_speed = dx_sample / dt_sample

                # High sensitivity conditions (catches subtle arm moves AND quick wrist snaps)
                swipe_right_cond = (disp_from_lock > 0.045) or (flick_dx > 0.038) or (flick_speed > 0.22)
                swipe_left_cond = (disp_from_lock < -0.045) or (flick_dx < -0.038) or (flick_speed < -0.22)

                # With invert_swipe = True (Default):
                # Flick/Swipe LEFT  -> Next Slide (VK_RIGHT)
                # Flick/Swipe RIGHT -> Prev Slide (VK_LEFT)
                if invert_swipe:
                    trigger_next = swipe_left_cond
                    trigger_prev = swipe_right_cond
                    next_str = "FLICK LEFT ⬅️ (NEXT SLIDE)"
                    prev_str = "FLICK RIGHT ➡️ (PREV SLIDE)"
                else:
                    trigger_next = swipe_right_cond
                    trigger_prev = swipe_left_cond
                    next_str = "FLICK RIGHT ➡️ (NEXT SLIDE)"
                    prev_str = "FLICK LEFT ⬅️ (PREV SLIDE)"

                if trigger_next:
                    print(f">>> [TRIGGER] {next_str} <<<")
                    press_key(VK_RIGHT)
                    play_audio(1600, 100)
                    last_action_text = f"ACTION: {next_str}"
                    last_action_color = (0, 255, 255)
                    is_locked = False
                    lock_anchor_x = None
                    cooldown_until = now + COOLDOWN_SEC
                    motion_history.clear()

                elif trigger_prev:
                    print(f">>> [TRIGGER] {prev_str} <<<")
                    press_key(VK_LEFT)
                    play_audio(1100, 100)
                    last_action_text = f"ACTION: {prev_str}"
                    last_action_color = (0, 180, 255)
                    is_locked = False
                    lock_anchor_x = None
                    cooldown_until = now + COOLDOWN_SEC
                    motion_history.clear()
        else:
            if not is_locked:
                hold_start_time = None
                charge_pct = 0.0
            motion_history.clear()

        if not pointing_detected and not is_locked:
            hold_start_time = None
            charge_pct = 0.0

        # -------------------------------------------------------------
        # Draw Real-Time Skeletal Lines & Dynamic HUD
        # -------------------------------------------------------------
        if nav_landmarks is not None:
            draw_cyber_hand(frame, nav_landmarks, hand_label=nav_label,
                            is_nav_hand=True, is_locked=is_locked, charge_pct=charge_pct)

        if click_landmarks is not None:
            draw_cyber_hand(frame, click_landmarks, hand_label=click_label,
                            is_nav_hand=False, is_locked=False, charge_pct=0.0, is_clicked=is_clicked)

        # -------------------------------------------------------------
        # Header Banner & Telemetry
        # -------------------------------------------------------------
        cv2.rectangle(frame, (0, 0), (w, 82), (15, 15, 25), -1)
        cv2.line(frame, (0, 82), (w, 82), (0, 200, 255), 2)

        role_mode = "RIGHT=NAV, LEFT=CLICK" if not invert_hands else "LEFT=NAV, RIGHT=CLICK"
        swipe_mode = "FLICK LEFT = NEXT | FLICK RIGHT = PREV" if invert_swipe else "FLICK RIGHT = NEXT | FLICK LEFT = PREV"

        cv2.putText(frame, f"TONY STARK PPT CONTROLLER // [{role_mode}] [HIGH SENSITIVITY]",
                    (20, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 255), 2, cv2.LINE_AA)

        if is_locked:
            remain_lock = max(0.0, lock_expires_at - now)
            badge_str = f"SYSTEM STATE: [ LOCKED & ARMED ] (Auto-Disarms in {remain_lock:.1f}s)"
            badge_color = (0, 255, 0)
        elif charge_pct > 0.0:
            badge_str = f"SYSTEM STATE: [ CHARGING LOCK: {charge_pct * 1.0:.1f}s / 1.0s ]"
            badge_color = (0, 215, 255)
        elif in_cooldown:
            badge_str = f"SYSTEM STATE: [ COOLDOWN LOCKOUT: {remaining_cd:.1f}s ]"
            badge_color = (0, 100, 255)
        else:
            badge_str = f"SYSTEM STATE: [ STANDBY ] [{swipe_mode}]"
            badge_color = (180, 180, 180)

        cv2.putText(frame, badge_str, (20, 52),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.48, badge_color, 2, cv2.LINE_AA)

        cv2.putText(frame, f"STATUS: {last_action_text}", (20, 74),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, last_action_color, 2, cv2.LINE_AA)

        # Bottom Quick Guide
        if in_cooldown:
            cd_pct = remaining_cd / COOLDOWN_SEC
            bar_w = int((w - 40) * cd_pct)
            cv2.rectangle(frame, (20, h - 35), (w - 20, h - 20), (40, 40, 40), -1)
            cv2.rectangle(frame, (20, h - 35), (20 + bar_w, h - 20), (0, 120, 255), -1)
            cv2.putText(frame, f"COOLDOWN ({remaining_cd:.1f}s)", (25, h - 42),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 160, 255), 1, cv2.LINE_AA)
        else:
            help_str = "Right Hand: Hold ☝️ 1.0s -> Flick LEFT (Next) / RIGHT (Prev) | Left Hand: Flash 🤟/🤘 (Click)"
            cv2.putText(frame, help_str, (20, h - 22),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.46, (150, 150, 150), 1, cv2.LINE_AA)

        cv2.imshow("Tony Stark PPT Gesture Controller", frame)

        key = cv2.waitKey(1) & 0xFF
        if key == 27 or key == ord('q'):
            break
        elif key == ord('s'):
            invert_swipe = not invert_swipe
            print(f"[HUD] Toggled Swipe Direction: invert_swipe = {invert_swipe}")
        elif key == ord('i'):
            invert_hands = not invert_hands
            print(f"[HUD] Toggled Hands Invert: invert_hands = {invert_hands}")

    cap.release()
    cv2.destroyAllWindows()
    print("[+] Controller shut down cleanly.")

if __name__ == "__main__":
    main()
