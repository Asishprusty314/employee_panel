import React, { useState, useEffect } from 'react';
import { Home, CheckSquare, Bell, Settings, Sun, Moon, User, LogOut, Plus, MoreVertical, Play, Pause, Square, Clock, X, Star } from 'lucide-react';

export default function EmployeeDashboard() {
  const [activeTab, setActiveTab] = useState('home');
  const [darkMode, setDarkMode] = useState(true);
  
  // Timer states
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerStopped, setIsTimerStopped] = useState(false);
  const [showStartConfirm, setShowStartConfirm] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [arrivalTime, setArrivalTime] = useState('');
  const [savedArrivalTime, setSavedArrivalTime] = useState('');
  const [inputArrivalTime, setInputArrivalTime] = useState('');
  const [timerStartTime, setTimerStartTime] = useState(null); // Track when timer actually started
  const [attendanceLogs, setAttendanceLogs] = useState(() => {
    const saved = localStorage.getItem('attendanceLogs');
    return saved ? JSON.parse(saved) : [];
  });
  const [pauseEvents, setPauseEvents] = useState([]);
  const [pauseStartTime, setPauseStartTime] = useState(null);
  const [totalPauseSeconds, setTotalPauseSeconds] = useState(0);
  const [showAttendanceHistory, setShowAttendanceHistory] = useState(false);
  const [showEndDayConfirm, setShowEndDayConfirm] = useState(false);
  const [isDayEnded, setIsDayEnded] = useState(() => {
    const today = new Date().toISOString().split('T')[0];
    const endedDate = localStorage.getItem('dayEndedDate');
    return endedDate === today;
  });
  const [timerRestored, setTimerRestored] = useState(false);

  // Task states
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      try {
        const parsedTasks = JSON.parse(saved);
        const now = new Date();
        // Restore running tasks with elapsed time calculated from start time
        return parsedTasks.map(task => {
          if (task.isRunning && task.startTime) {
            const startTime = new Date(task.startTime);
            const elapsed = Math.floor((now - startTime) / 1000);
            return {
              ...task,
              timer: elapsed
            };
          }
          return {
            ...task,
            timer: task.timer || 0
          };
        });
      } catch (e) {
        console.error('Error loading tasks:', e);
        return [
          { id: 1, name: 'Design Homepage', details: 'Create the main landing page design with modern UI/UX principles', status: 'untouched', isRunning: false, timer: 0 },
          { id: 2, name: 'API Integration', details: 'Integrate backend APIs with frontend components', status: 'paused', isRunning: false, timer: 1245 }
        ];
      }
    }
    return [
      { id: 1, name: 'Design Homepage', details: 'Create the main landing page design with modern UI/UX principles', status: 'untouched', isRunning: false, timer: 0 },
      { id: 2, name: 'API Integration', details: 'Integrate backend APIs with frontend components', status: 'paused', isRunning: false, timer: 1245 }
    ];
  });
  const [showAddTask, setShowAddTask] = useState(false);
  const [showEditTask, setShowEditTask] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDetails, setNewTaskDetails] = useState('');
  const [openDropdown, setOpenDropdown] = useState(null);
  const [deletedTasks, setDeletedTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [commentingTask, setCommentingTask] = useState(null);
  const [comment, setComment] = useState('');
  const [showHistoricalTasks, setShowHistoricalTasks] = useState(false);
  const [historicalTasksByDate, setHistoricalTasksByDate] = useState([]);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [taskActionMessage, setTaskActionMessage] = useState('');

  // Notification states
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('notifications');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Convert date strings back to Date objects
      return parsed.map(notif => ({
        ...notif,
        date: new Date(notif.date)
      }));
    }
    return [
      { id: 1, dashboard: 'Project Alpha', home: 'New update available', task: 'Complete design review', notification: 'Due today at 5 PM', settings: 'Priority: High', date: new Date('2025-11-09'), isFavorite: false, isRead: false },
      { id: 2, dashboard: 'Project Beta', home: 'Team meeting scheduled', task: 'Prepare presentation', notification: 'Tomorrow at 10 AM', settings: 'Priority: Medium', date: new Date('2025-11-10'), isFavorite: true, isRead: true },
      { id: 3, dashboard: 'Project Gamma', home: 'Code review pending', task: 'Fix bugs in module', notification: 'Assigned to you', settings: 'Priority: High', date: new Date('2025-10-15'), isFavorite: false, isRead: false }
    ];
  });
  const [filterType, setFilterType] = useState('all');
  const [filterValue, setFilterValue] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState([]);

  // Settings states
  const [profilePicture, setProfilePicture] = useState(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showContactAdmin, setShowContactAdmin] = useState(false);
  const [adminMessage, setAdminMessage] = useState('');
  const [showEditMenu, setShowEditMenu] = useState(false);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Restore timer state from localStorage on mount
  useEffect(() => {
    const savedTimerState = localStorage.getItem('workTimerState');
    if (savedTimerState) {
      const state = JSON.parse(savedTimerState);
      const now = new Date();
      const savedDate = state.date;
      const currentDate = now.toISOString().split('T')[0];
      
      // Check if it's past midnight - reset everything
      if (savedDate !== currentDate) {
        localStorage.removeItem('workTimerState');
        localStorage.removeItem('dayEndedDate');
        setIsDayEnded(false);
        return;
      }
      
      // Restore state if same day
      if (state.isRunning) {
        setIsTimerRunning(true);
        setIsTimerPaused(state.isPaused || false);
        setSavedArrivalTime(state.arrivalTime);
        setArrivalTime(state.arrivalTime);
        setTimerStartTime(new Date(state.startTime));
        setPauseEvents(state.pauseEvents || []);
        setTotalPauseSeconds(state.totalPauseSeconds || 0);
        setTimerRestored(true);
        
        // Calculate elapsed time based on start time
        const startTime = new Date(state.startTime);
        let totalElapsed = Math.floor((now - startTime) / 1000);
        
        // If paused, add time from pause start to now
        if (state.isPaused && state.pauseStartTime) {
          const pauseStart = new Date(state.pauseStartTime);
          const currentPauseDuration = Math.floor((now - pauseStart) / 1000);
          setTotalPauseSeconds(state.totalPauseSeconds + currentPauseDuration);
          setPauseStartTime(pauseStart);
        }
        
        setElapsedSeconds(totalElapsed);
        
        // Show notification
        setTaskActionMessage(`🔄 Timer restored! Your work session is continuing from where you left off.`);
        setTimeout(() => {
          setTaskActionMessage('');
          setTimerRestored(false);
        }, 5000);
      } else if (state.isStopped) {
        setIsTimerStopped(true);
        setIsDayEnded(state.isDayEnded || false);
      }
    }
  }, []);

  // Timer effect - calculate elapsed time based on actual time difference (FIXED!)
  useEffect(() => {
    let interval;
    if (isTimerRunning && !isTimerPaused && timerStartTime) {
      interval = setInterval(() => {
        const now = new Date();
        const totalElapsed = Math.floor((now - timerStartTime) / 1000);
        setElapsedSeconds(totalElapsed);
      }, 1000);
    }
    
    // Save timer state to localStorage
    if (isTimerRunning || isTimerStopped) {
      const now = new Date();
      const state = {
        date: now.toISOString().split('T')[0],
        isRunning: isTimerRunning,
        isPaused: isTimerPaused,
        isStopped: isTimerStopped,
        isDayEnded: isDayEnded,
        arrivalTime: savedArrivalTime,
        startTime: timerStartTime ? timerStartTime.toISOString() : null,
        pauseStartTime: pauseStartTime ? pauseStartTime.toISOString() : null,
        pauseEvents: pauseEvents,
        totalPauseSeconds: totalPauseSeconds
      };
      localStorage.setItem('workTimerState', JSON.stringify(state));
    }
    
    return () => clearInterval(interval);
  }, [isTimerRunning, isTimerPaused, isTimerStopped, isDayEnded, savedArrivalTime, timerStartTime, pauseStartTime, pauseEvents, totalPauseSeconds]);

  // Task timer effect - calculate elapsed time from start time
 useEffect(() => {
  const interval = setInterval(() => {
    setTasks(prevTasks => 
      prevTasks.map(task => {
        if (task.isRunning && task.startTime) {
          const elapsed = Math.floor((Date.now() - new Date(task.startTime).getTime()) / 1000);
          return { ...task, timer: elapsed };
        }
        return task;
      })
    );
  }, 1000);

  return () => clearInterval(interval);
}, []);


  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openDropdown !== null) {
        const dropdownElement = document.getElementById(`dropdown-${openDropdown}`);
        const buttonElement = document.getElementById(`dropdown-button-${openDropdown}`);
        if (dropdownElement && buttonElement && !dropdownElement.contains(event.target) && !buttonElement.contains(event.target)) {
          setOpenDropdown(null);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openDropdown]);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Save attendance logs to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('attendanceLogs', JSON.stringify(attendanceLogs));
  }, [attendanceLogs]);

  // Handle ESC key to close historical tasks modal
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        if (showHistoricalTasks) {
          setShowHistoricalTasks(false);
          setHistoricalTasksByDate([]);
        }
        if (showAttendanceHistory) {
          setShowAttendanceHistory(false);
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showHistoricalTasks, showAttendanceHistory]);

  // Check if it's a new day and clear the ended flag
  useEffect(() => {
    const checkNewDay = () => {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      
      // Check if it's past midnight (00:00)
      const savedTimerState = localStorage.getItem('workTimerState');
      const endedDate = localStorage.getItem('dayEndedDate');
      
      if (savedTimerState) {
        const state = JSON.parse(savedTimerState);
        if (state.date !== today) {
          // It's a new day, reset everything
          localStorage.removeItem('workTimerState');
          localStorage.removeItem('dayEndedDate');
          setIsTimerRunning(false);
          setIsTimerPaused(false);
          setElapsedSeconds(0);
          setIsTimerStopped(false);
          setIsDayEnded(false);
          setArrivalTime('');
          setSavedArrivalTime('');
          setPauseEvents([]);
          setPauseStartTime(null);
          setTotalPauseSeconds(0);
          setTimerStartTime(null);
          
          // Show notification that it's a new day
          if (currentHour === 0 && currentMinute === 0) {
            setTaskActionMessage('🌅 New day has begun! You can now start your work timer.');
            setTimeout(() => setTaskActionMessage(''), 5000);
          }
        }
      }
      
      if (endedDate && endedDate !== today) {
        // It's a new day, clear the flag
        localStorage.removeItem('dayEndedDate');
        setIsDayEnded(false);
      }
    };
    
    checkNewDay();
    // Check every minute if the day has changed
    const interval = setInterval(checkNewDay, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartTimer = () => {
    const today = new Date().toISOString().split('T')[0];
    const endedDate = localStorage.getItem('dayEndedDate');
    
    if (endedDate === today) {
      setTaskActionMessage('⛔ You have already ended your work day today. Please start fresh tomorrow.');
      setTimeout(() => setTaskActionMessage(''), 4000);
      return;
    }
    
    const now = new Date();
    const currentTimeValue = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    setInputArrivalTime(currentTimeValue);
    setShowStartConfirm(true);
  };

  const confirmStartTimer = () => {
    if (!inputArrivalTime.trim()) {
      alert('Please enter your arrival time');
      return;
    }
    
    // Validate that attendance is for today only
    const today = new Date();
    const todayDateString = today.toISOString().split('T')[0];
    
    // Check if there's already an attendance log for today
    const existingLog = attendanceLogs.find(log => log.date === todayDateString);
    if (existingLog) {
      alert('You have already recorded attendance for today. You cannot start the timer again.');
      setShowStartConfirm(false);
      setInputArrivalTime('');
      return;
    }
    
    const now = new Date();
    setArrivalTime(inputArrivalTime);
    setSavedArrivalTime(inputArrivalTime);
    setTimerStartTime(now); // Save the actual start time
    setIsTimerRunning(true);
    setIsTimerPaused(false);
    setIsTimerStopped(false);
    setShowStartConfirm(false);
    setInputArrivalTime('');
    setIsDayEnded(false);
    setElapsedSeconds(0); // Reset to 0 when starting fresh
  };

  const handlePauseResumeTimer = () => {
    if (!isTimerPaused) {
      // Pausing the timer
      const pauseTime = new Date();
      setPauseStartTime(pauseTime);
      setIsTimerPaused(true);
    } else {
      // Resuming the timer
      if (pauseStartTime) {
        const resumeTime = new Date();
        const pauseDuration = Math.floor((resumeTime - pauseStartTime) / 1000); // in seconds
        
        const newPauseEvent = {
          pausedAt: pauseStartTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          resumedAt: resumeTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          duration: pauseDuration
        };
        
        setPauseEvents(prev => [...prev, newPauseEvent]);
        setTotalPauseSeconds(prev => prev + pauseDuration);
        setPauseStartTime(null);
      }
      setIsTimerPaused(false);
    }
  };

  const handleEndDayClick = () => {
    setShowEndDayConfirm(true);
  };

  const confirmEndDay = () => {
    handleStopTimer();
    setShowEndDayConfirm(false);
  };

  const handleStopTimer = () => {
    if (!isTimerRunning) return;
    
    const now = new Date();
    const dateKey = now.toISOString().split('T')[0];
    const departureTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    // If currently paused, close the pause event
    let finalPauseEvents = [...pauseEvents];
    let finalTotalPauseSeconds = totalPauseSeconds;
    
    if (isTimerPaused && pauseStartTime) {
      const pauseDuration = Math.floor((now - pauseStartTime) / 1000);
      finalPauseEvents.push({
        pausedAt: pauseStartTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        resumedAt: departureTime + ' (End of Day)',
        duration: pauseDuration
      });
      finalTotalPauseSeconds += pauseDuration;
    }
    
    const netWorkSeconds = elapsedSeconds - finalTotalPauseSeconds;
    
    const newLog = {
      date: dateKey,
      arrival: savedArrivalTime,
      departure: departureTime,
      totalTime: formatTime(elapsedSeconds),
      totalTimeSeconds: elapsedSeconds,
      pauseTime: formatTime(finalTotalPauseSeconds),
      pauseTimeSeconds: finalTotalPauseSeconds,
      netWorkTime: formatTime(netWorkSeconds),
      netWorkTimeSeconds: netWorkSeconds,
      pauseEvents: finalPauseEvents,
      pauseCount: finalPauseEvents.length
    };

    const existingLogIndex = attendanceLogs.findIndex(log => log.date === dateKey);
    let updatedLogs;
    
    if (existingLogIndex !== -1) {
      updatedLogs = [...attendanceLogs];
      updatedLogs[existingLogIndex] = newLog;
    } else {
      updatedLogs = [...attendanceLogs, newLog];
    }

    setAttendanceLogs(updatedLogs);
    setIsTimerRunning(false);
    setIsTimerPaused(false);
    setIsTimerStopped(true);
    setIsDayEnded(true);
    
    // Mark this day as ended in localStorage
    localStorage.setItem('dayEndedDate', dateKey);
    
    // Show success message
    setTaskActionMessage(`🎯 Work day ended! Net work time: ${formatTime(netWorkSeconds)}. You cannot start the timer again today.`);
    setTimeout(() => setTaskActionMessage(''), 5000);
  };

  const resetTimer = () => {
    const today = new Date().toISOString().split('T')[0];
    const endedDate = localStorage.getItem('dayEndedDate');
    
    // Only allow reset if it's a new day or if the day hasn't been ended yet
    if (endedDate && endedDate !== today) {
      // It's a new day, clear the ended date flag
      localStorage.removeItem('dayEndedDate');
      localStorage.removeItem('workTimerState');
      setIsDayEnded(false);
    } else if (endedDate === today) {
      // Same day, cannot reset
      setTaskActionMessage('⛔ You cannot start a new session today. Please wait until tomorrow.');
      setTimeout(() => setTaskActionMessage(''), 4000);
      return;
    }
    
    setIsTimerRunning(false);
    setIsTimerPaused(false);
    setElapsedSeconds(0);
    setIsTimerStopped(false);
    setArrivalTime('');
    setSavedArrivalTime('');
    setInputArrivalTime('');
    setPauseEvents([]);
    setPauseStartTime(null);
    setTotalPauseSeconds(0);
    setIsDayEnded(false);
    setTimerStartTime(null);
    localStorage.removeItem('workTimerState');
  };

  const addTask = () => {
    if (newTaskName.trim() && newTaskDetails.trim()) {
      const newTask = {
        id: Date.now(),
        name: newTaskName,
        details: newTaskDetails,
        status: 'untouched',
        isRunning: false,
        timer: 0
      };
      setTasks([...tasks, newTask]);
      setNewTaskName('');
      setNewTaskDetails('');
      setShowAddTask(false);
    }
  };

  const startTask = (taskId) => {
    const now = new Date();
    setTasks(prevTasks => prevTasks.map(task => {
      if (task.id === taskId) {
        return { 
          ...task, 
          isRunning: true, 
          status: 'running',
          startTime: now.toISOString(), // Save start time for persistence
          timer: task.timer || 0 // Keep existing timer value
        };
      }
      return task;
    }));
    setOpenDropdown(null);
  };

  const pauseTask = (taskId) => {
    const now = new Date();
    setTasks(prevTasks => prevTasks.map(task => {
      if (task.id === taskId && task.isRunning && task.startTime) {
        const startTime = new Date(task.startTime);
        const elapsed = Math.floor((now - startTime) / 1000);
        return { 
          ...task, 
          isRunning: false, 
          status: 'paused',
          timer: elapsed, // Save final elapsed time
          startTime: null // Clear start time since paused
        };
      }
      return task;
    }));
    setOpenDropdown(null);
  };

  const markTaskComplete = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      const now = new Date();
      const dateKey = now.toISOString().split('T')[0];
      
      // Calculate final timer value if task is running
      let finalTimer = task.timer || 0;
      if (task.isRunning && task.startTime) {
        const startTime = new Date(task.startTime);
        finalTimer = Math.floor((now - startTime) / 1000);
      }
      
      const completedTask = {
        ...task,
        status: 'completed',
        isRunning: false,
        timer: finalTimer,
        startTime: null,
        completedDate: dateKey
      };

      const existingHistory = localStorage.getItem('taskHistory');
      const history = existingHistory ? JSON.parse(existingHistory) : {};
      
      if (!history[dateKey]) {
        history[dateKey] = [];
      }
      history[dateKey].push(completedTask);
      
      localStorage.setItem('taskHistory', JSON.stringify(history));
      console.log('Task saved to history:', completedTask);
      console.log('Current history:', history);
      
      setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
      
      // Show success message
      setTaskActionMessage(`✅ "${task.name}" marked as completed and saved to history!`);
      setTimeout(() => setTaskActionMessage(''), 3000);
      
      // Auto-refresh history if modal is open
      if (showHistoricalTasks) {
        loadAllHistoricalTasks();
      }
    }
    setOpenDropdown(null);
  };

  const markTaskUncompleted = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      const now = new Date();
      const dateKey = now.toISOString().split('T')[0];
      
      // Calculate final timer value if task is running
      let finalTimer = task.timer || 0;
      if (task.isRunning && task.startTime) {
        const startTime = new Date(task.startTime);
        finalTimer = Math.floor((now - startTime) / 1000);
      }
      
      const uncompletedTask = {
        ...task,
        status: 'uncompleted',
        isRunning: false,
        timer: finalTimer,
        startTime: null,
        uncompletedDate: dateKey
      };

      const existingHistory = localStorage.getItem('taskHistory');
      const history = existingHistory ? JSON.parse(existingHistory) : {};
      
      if (!history[dateKey]) {
        history[dateKey] = [];
      }
      history[dateKey].push(uncompletedTask);
      
      localStorage.setItem('taskHistory', JSON.stringify(history));
      
      setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
      
      // Show success message
      setTaskActionMessage(`❌ "${task.name}" marked as uncompleted and saved to history!`);
      setTimeout(() => setTaskActionMessage(''), 3000);
      
      // Auto-refresh history if modal is open
      if (showHistoricalTasks) {
        loadAllHistoricalTasks();
      }
    }
    setOpenDropdown(null);
  };

  const editTask = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setEditingTask(task);
      setNewTaskName(task.name);
      setNewTaskDetails(task.details);
      setShowEditTask(true);
    }
    setOpenDropdown(null);
  };

  const saveEditTask = () => {
    if (editingTask && newTaskName.trim() && newTaskDetails.trim()) {
      setTasks(prevTasks => prevTasks.map(task => 
        task.id === editingTask.id 
          ? { ...task, name: newTaskName, details: newTaskDetails }
          : task
      ));
      setNewTaskName('');
      setNewTaskDetails('');
      setShowEditTask(false);
      setEditingTask(null);
    }
  };

  const deleteTask = (taskId) => {
    const taskToDelete = tasks.find(t => t.id === taskId);
    if (taskToDelete) {
      setDeletedTasks([...deletedTasks, taskToDelete]);
      setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
    }
    setOpenDropdown(null);
  };

  const undoDelete = (taskId) => {
    const taskToRestore = deletedTasks.find(t => t.id === taskId);
    if (taskToRestore) {
      setTasks([...tasks, taskToRestore]);
      setDeletedTasks(prevDeleted => prevDeleted.filter(t => t.id !== taskId));
    }
  };

  const openCommentModal = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setCommentingTask(task);
      setComment(task.comment || '');
      setShowCommentModal(true);
    }
    setOpenDropdown(null);
  };

  const saveComment = () => {
    if (commentingTask) {
      setTasks(prevTasks => prevTasks.map(task =>
        task.id === commentingTask.id
          ? { ...task, comment: comment }
          : task
      ));
      setShowCommentModal(false);
      setCommentingTask(null);
      setComment('');
    }
  };

  const loadAllHistoricalTasks = () => {
    const existingHistory = localStorage.getItem('taskHistory');
    console.log('Loading history from localStorage:', existingHistory);
    
    if (existingHistory) {
      const history = JSON.parse(existingHistory);
      console.log('Parsed history:', history);
      
      const today = new Date().toISOString().split('T')[0];
      
      const sortedDates = Object.keys(history).sort((a, b) => new Date(b) - new Date(a));
      
      const organizedTasks = sortedDates.map(dateKey => ({
        date: new Date(dateKey).toLocaleDateString('en-US', { 
          weekday: 'short', 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        }),
        tasks: history[dateKey],
        isToday: dateKey === today
      }));
      
      console.log('Organized tasks:', organizedTasks);
      
      setHistoricalTasksByDate(organizedTasks);
      setShowHistoricalTasks(true);
    } else {
      console.log('No history found in localStorage');
      setHistoricalTasksByDate([]);
      setShowHistoricalTasks(true);
    }
  };

  const loadAttendanceHistory = () => {
    setShowAttendanceHistory(true);
  };

  const getIndicatorColor = (status, isRunning) => {
    if (isRunning) return 'bg-green-500 animate-pulse';
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'uncompleted': return 'bg-red-500';
      case 'paused': return 'bg-yellow-500';
      case 'running': return 'bg-green-500 animate-pulse';
      default: return 'bg-blue-500';
    }
  };

  const toggleFavorite = (id) => {
    setNotifications(notifications.map(notif =>
      notif.id === id ? { ...notif, isFavorite: !notif.isFavorite } : notif
    ));
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notif =>
      notif.id === id ? { ...notif, isRead: true } : notif
    ));
  };

  const handleSelectNotification = (id) => {
    setSelectedNotifications(prev =>
      prev.includes(id) ? prev.filter(nId => nId !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    setNotifications(notifications.filter(notif => !selectedNotifications.includes(notif.id)));
    setSelectedNotifications([]);
    setIsEditMode(false);
  };

  const getFilteredNotifications = () => {
    let filtered = notifications;

    if (filterType === 'favorites') {
      filtered = filtered.filter(notif => notif.isFavorite);
    } else if (filterType === 'unread') {
      filtered = filtered.filter(notif => !notif.isRead);
    } else if (filterType === 'today') {
      const today = new Date().toDateString();
      filtered = filtered.filter(notif => notif.date.toDateString() === today);
    } else if (filterType === 'date' && filterValue) {
      const selectedDate = new Date(filterValue).toDateString();
      filtered = filtered.filter(notif => notif.date.toDateString() === selectedDate);
    }

    return filtered;
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (newPassword === confirmPassword && newPassword.length >= 8) {
      alert('Password changed successfully!');
      setShowChangePassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      alert('Passwords do not match or are too short (minimum 8 characters)');
    }
  };

  const handleContactAdmin = (e) => {
    e.preventDefault();
    if (adminMessage.trim()) {
      alert('Message sent to admin successfully!');
      setShowContactAdmin(false);
      setAdminMessage('');
    }
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className={`min-h-screen flex ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-indigo-50 via-white to-purple-50'}`}>
      {/* Toast Notification */}
      {taskActionMessage && (
        <div className="fixed top-4 right-4 z-50 transition-all duration-300 ease-in-out">
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg shadow-2xl border px-6 py-4 flex items-center gap-3 max-w-md`}>
            <div className="flex-1">
              <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {taskActionMessage}
              </p>
            </div>
            <button
              onClick={() => setTaskActionMessage('')}
              className={`${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sidebar - Fixed width */}
      <div className={`w-20 lg:w-64 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-r flex flex-col transition-all duration-300`}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">ED</span>
          </div>
          <span className={`ml-3 text-xl font-bold hidden lg:block ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            Dashboard
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-center lg:justify-start lg:px-6 py-4 transition-all ${
                activeTab === item.id
                  ? darkMode
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-50 text-indigo-600 border-r-4 border-indigo-600'
                  : darkMode
                  ? 'text-gray-400 hover:bg-gray-700 hover:text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-6 h-6" />
              <span className="ml-3 font-medium hidden lg:block">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User Profile */}
        <div className={`p-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-center lg:justify-start">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div className="ml-3 hidden lg:block">
              <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>John Doe</p>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Employee</p>
            </div>
          </div>
          <button 
            className={`w-full mt-4 flex items-center justify-center lg:justify-start px-4 py-2 rounded-lg transition ${
              darkMode ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-50 hover:bg-red-100 text-red-600'
            }`}
          >
            <LogOut className="w-5 h-5" />
            <span className="ml-2 hidden lg:block">Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content - Flexible width */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header - Full width */}
        <header className={`h-16 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b flex items-center justify-between px-4 lg:px-8`}>
          <div>
            <h1 className={`text-xl lg:text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {navItems.find(item => item.id === activeTab)?.label}
            </h1>
            <p className={`text-xs lg:text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg transition ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </header>

        {/* Content Area - Full width with proper padding */}
        <div className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="w-full max-w-full">
            {/* Home Tab */}
            {activeTab === 'home' && (
              <div className="space-y-6">
                {/* Stats Grid - Responsive */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                  <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Active Tasks</p>
                        <p className={`text-3xl font-bold mt-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>{tasks.length}</p>
                      </div>
                      <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                        <CheckSquare className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                      </div>
                    </div>
                  </div>

                  <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Notifications</p>
                        <p className={`text-3xl font-bold mt-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>{notifications.filter(n => !n.isRead).length}</p>
                      </div>
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                        <Bell className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                      </div>
                    </div>
                  </div>

                  <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Time Today</p>
                        <p className={`text-3xl font-bold mt-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>{formatTime(elapsedSeconds)}</p>
                      </div>
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                        <Clock className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                  </div>

                  <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Status</p>
                        <p className={`text-xl font-bold mt-2 ${
                          isTimerRunning && !isTimerPaused ? 'text-green-600 dark:text-green-400' :
                          isTimerPaused ? 'text-yellow-600 dark:text-yellow-400' :
                          'text-gray-600 dark:text-gray-400'
                        }`}>
                          {isTimerRunning && !isTimerPaused ? 'Active' : isTimerPaused ? 'Paused' : 'Offline'}
                        </p>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${
                        isTimerRunning && !isTimerPaused ? 'bg-green-500 animate-pulse' :
                        isTimerPaused ? 'bg-yellow-500' : 'bg-gray-400'
                      }`}></div>
                    </div>
                  </div>
                </div>

                {/* Timer Section - Full width */}
                <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 lg:p-8 border shadow-sm`}>
                  {/* Day Ended Banner */}
                  {isDayEnded && (
                    <div className={`mb-6 p-4 rounded-lg border-l-4 ${darkMode ? 'bg-red-900/20 border-red-600' : 'bg-red-50 border-red-500'}`}>
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                            <X className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm font-semibold ${darkMode ? 'text-red-300' : 'text-red-800'}`}>
                            Work Day Ended
                          </p>
                          <p className={`text-xs mt-1 ${darkMode ? 'text-red-400' : 'text-red-700'}`}>
                            You have already completed your attendance for today. Please come back tomorrow to start a new work session.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                    <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Work Timer</h2>
                    <div className="flex items-center gap-3">
                      {isTimerRunning && !isTimerPaused && (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          <span className={`text-xs font-medium ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                            Running in background
                          </span>
                        </div>
                      )}
                      {isTimerRunning && isTimerPaused && (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          <span className={`text-xs font-medium ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>
                            Paused
                          </span>
                        </div>
                      )}
                      <button
                        onClick={loadAttendanceHistory}
                        className={`px-4 py-2 rounded-lg transition flex items-center gap-2 text-sm ${
                          darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        Attendance History
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                    <div className="flex-1 w-full">
                      <div className={`text-center p-6 lg:p-8 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Current Time</p>
                        <p className={`text-3xl lg:text-5xl font-mono font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                          {currentTime.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex-1 w-full">
                      <div className={`text-center p-6 lg:p-8 rounded-lg ${
                        isTimerRunning && !isTimerPaused ? 'bg-green-50 dark:bg-green-900/20' :
                        isTimerPaused ? 'bg-yellow-50 dark:bg-yellow-900/20' :
                        'bg-gray-50 dark:bg-gray-700'
                      }`}>
                        <p className={`text-sm mb-2 ${
                          isTimerRunning ? darkMode ? 'text-gray-300' : 'text-gray-700' :
                          darkMode ? 'text-gray-400' : 'text-gray-600'
                        }`}>Work Duration</p>
                        <p className={`text-3xl lg:text-5xl font-mono font-bold ${
                          isTimerRunning && !isTimerPaused ? 'text-green-600 dark:text-green-400' :
                          isTimerPaused ? 'text-yellow-600 dark:text-yellow-400' :
                          darkMode ? 'text-white' : 'text-gray-800'
                        }`}>
                          {formatTime(elapsedSeconds)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {savedArrivalTime && (
                    <div className={`mt-6 p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-indigo-50'}`}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex items-center justify-between">
                          <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-indigo-700'}`}>
                            <span className="font-semibold">Your Arrival Time:</span>
                          </p>
                          <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                            {savedArrivalTime}
                          </span>
                        </div>
                        {pauseEvents.length > 0 && (
                          <>
                            <div className="flex items-center justify-between">
                              <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-indigo-700'}`}>
                                <span className="font-semibold">Total Pauses:</span>
                              </p>
                              <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>
                                {pauseEvents.length} time{pauseEvents.length !== 1 ? 's' : ''}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-indigo-700'}`}>
                                <span className="font-semibold">Pause Duration:</span>
                              </p>
                              <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>
                                {formatTime(totalPauseSeconds)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-indigo-700'}`}>
                                <span className="font-semibold">Net Work Time:</span>
                              </p>
                              <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                                {formatTime(elapsedSeconds - totalPauseSeconds)}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap gap-3">
                    {!isTimerRunning && !isTimerStopped && (
                      <button
                        onClick={handleStartTimer}
                        disabled={isDayEnded}
                        className={`flex-1 min-w-[120px] ${
                          isDayEnded 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-green-600 hover:bg-green-700'
                        } text-white px-6 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2`}
                        title={isDayEnded ? 'You have already ended your day. Try again tomorrow.' : 'Start your work day'}
                      >
                        <Play className="w-5 h-5" />
                        {isDayEnded ? 'Day Already Ended' : 'Start Day'}
                      </button>
                    )}
                    
                    {isTimerRunning && (
                      <>
                        <button
                          onClick={handlePauseResumeTimer}
                          className={`flex-1 min-w-[120px] ${
                            isTimerPaused
                              ? 'bg-green-600 hover:bg-green-700'
                              : 'bg-yellow-600 hover:bg-yellow-700'
                          } text-white px-6 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2`}
                        >
                          {isTimerPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                          {isTimerPaused ? 'Resume' : 'Pause'}
                        </button>
                        <button
                          onClick={handleEndDayClick}
                          className="flex-1 min-w-[120px] bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
                        >
                          <Square className="w-5 h-5" />
                          End Day
                        </button>
                      </>
                    )}

                    {isTimerStopped && !isDayEnded && (
                      <button
                        onClick={resetTimer}
                        className="flex-1 min-w-[120px] bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition"
                      >
                        Start New Day
                      </button>
                    )}
                    
                    {isTimerStopped && isDayEnded && (
                      <div className={`flex-1 min-w-[120px] px-6 py-3 rounded-lg text-center ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                        <p className="font-medium">Day Ended</p>
                        <p className="text-xs mt-1">Come back tomorrow to start a new day</p>
                      </div>
                    )}
                  </div>

                  {/* Info Panel */}
                  {isTimerRunning && (
                    <div className={`mt-6 p-4 rounded-lg border-l-4 ${
                      isTimerPaused 
                        ? darkMode ? 'bg-yellow-900/20 border-yellow-600' : 'bg-yellow-50 border-yellow-500'
                        : darkMode ? 'bg-green-900/20 border-green-600' : 'bg-green-50 border-green-500'
                    }`}>
                      <div className="flex items-start gap-3">
                        <Clock className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                          isTimerPaused 
                            ? darkMode ? 'text-yellow-400' : 'text-yellow-600'
                            : darkMode ? 'text-green-400' : 'text-green-600'
                        }`} />
                        <div>
                          <p className={`text-sm font-medium ${
                            isTimerPaused 
                              ? darkMode ? 'text-yellow-300' : 'text-yellow-800'
                              : darkMode ? 'text-green-300' : 'text-green-800'
                          }`}>
                            {isTimerPaused ? 'Timer Paused' : 'Timer Running'}
                          </p>
                          <p className={`text-xs mt-1 ${
                            isTimerPaused 
                              ? darkMode ? 'text-yellow-400/80' : 'text-yellow-700'
                              : darkMode ? 'text-green-400/80' : 'text-green-700'
                          }`}>
                            {isTimerPaused 
                              ? 'Your timer is paused. Click Resume to continue tracking time.'
                              : 'Your timer is actively tracking in the background. Even if you close the browser or reload the page, your time will continue counting. Everything resets at midnight (12:00 AM).'
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Recent Activity - Full width */}
                <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                  <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Recent Activity</h2>
                  <div className="space-y-3">
                    {tasks.slice(0, 3).map(task => (
                      <div key={task.id} className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} flex items-center gap-4`}>
                        <div className={`w-2 h-2 rounded-full ${getIndicatorColor(task.status, task.isRunning)}`}></div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium truncate ${darkMode ? 'text-white' : 'text-gray-800'}`}>{task.name}</p>
                          <p className={`text-sm truncate ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{task.details}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          task.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                          task.status === 'paused' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                          task.status === 'running' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                          'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                        }`}>
                          {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
              <div className="space-y-6">
                {/* Task Header - Full width */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>My Tasks</h2>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Manage and track your daily tasks</p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={loadAllHistoricalTasks}
                      className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                        darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Clock className="w-5 h-5" />
                      <span className="hidden sm:inline">History</span>
                    </button>
                    <button
                      onClick={() => setShowAddTask(true)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="hidden sm:inline">Add Task</span>
                    </button>
                  </div>
                </div>

                {/* Tasks Grid - Responsive */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {tasks.map(task => (
                    <div key={task.id} className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm hover:shadow-md transition`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${getIndicatorColor(task.status, task.isRunning)}`}></div>
                          <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{task.name}</h3>
                        </div>
                        <div className="relative">
                          <button
                            id={`dropdown-button-${task.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenDropdown(openDropdown === task.id ? null : task.id);
                            }}
                            className={`p-2 rounded-lg transition ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                          >
                            <MoreVertical className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                          </button>
                          
                          {openDropdown === task.id && (
                            <div 
                              id={`dropdown-${task.id}`}
                              className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'} border z-10`}
                            >
                              {!task.isRunning && task.status !== 'running' && (
                                <button
                                  onClick={() => startTask(task.id)}
                                  className={`w-full text-left px-4 py-2 ${darkMode ? 'hover:bg-gray-600 text-white' : 'hover:bg-gray-50 text-gray-800'} flex items-center gap-2`}
                                >
                                  <Play className="w-4 h-4" />
                                  Start Task
                                </button>
                              )}
                              {task.isRunning && (
                                <button
                                  onClick={() => pauseTask(task.id)}
                                  className={`w-full text-left px-4 py-2 ${darkMode ? 'hover:bg-gray-600 text-white' : 'hover:bg-gray-50 text-gray-800'} flex items-center gap-2`}
                                >
                                  <Pause className="w-4 h-4" />
                                  Pause Task
                                </button>
                              )}
                              <button
                                onClick={() => markTaskComplete(task.id)}
                                className={`w-full text-left px-4 py-2 ${darkMode ? 'hover:bg-gray-600 text-white' : 'hover:bg-gray-50 text-gray-800'} flex items-center gap-2`}
                              >
                                <CheckSquare className="w-4 h-4" />
                                Mark Complete
                              </button>
                              <button
                                onClick={() => markTaskUncompleted(task.id)}
                                className={`w-full text-left px-4 py-2 ${darkMode ? 'hover:bg-gray-600 text-white' : 'hover:bg-gray-50 text-gray-800'} flex items-center gap-2`}
                              >
                                <X className="w-4 h-4" />
                                Mark Uncompleted
                              </button>
                              <button
                                onClick={() => editTask(task.id)}
                                className={`w-full text-left px-4 py-2 ${darkMode ? 'hover:bg-gray-600 text-white' : 'hover:bg-gray-50 text-gray-800'}`}
                              >
                                Edit Task
                              </button>
                              <button
                                onClick={() => openCommentModal(task.id)}
                                className={`w-full text-left px-4 py-2 ${darkMode ? 'hover:bg-gray-600 text-white' : 'hover:bg-gray-50 text-gray-800'}`}
                              >
                                Add Comment
                              </button>
                              <button
                                onClick={() => deleteTask(task.id)}
                                className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600"
                              >
                                Delete Task
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className={`text-sm mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{task.details}</p>

                      <div className="flex items-center justify-between">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          task.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                          task.status === 'paused' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                          task.status === 'running' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                          'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                        }`}>
                          {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                        </span>
                        <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                          {formatTime(task.timer || 0)}
                        </span>
                      </div>

                      {task.comment && (
                        <div className={`mt-4 p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                          <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Comment:</p>
                          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{task.comment}</p>
                        </div>
                      )}
                      
                      {task.isRunning && (
                        <div className={`mt-4 p-2 rounded-lg ${darkMode ? 'bg-green-900/20' : 'bg-green-50'}`}>
                          <p className={`text-xs ${darkMode ? 'text-green-400' : 'text-green-700'}`}>
                            ⏱️ Timer running - persists across page reloads
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {deletedTasks.length > 0 && (
                  <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                    <h3 className={`font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Recently Deleted</h3>
                    <div className="space-y-2">
                      {deletedTasks.map(task => (
                        <div key={task.id} className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} flex items-center justify-between`}>
                          <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{task.name}</span>
                          <button
                            onClick={() => undoDelete(task.id)}
                            className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                          >
                            Undo
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                {/* Notification Header - Full width */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Notifications</h2>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Stay updated with your latest notifications</p>
                  </div>
                  <button
                    onClick={() => {
                      setIsEditMode(!isEditMode);
                      if (isEditMode) setSelectedNotifications([]);
                    }}
                    className={`px-4 py-2 rounded-lg transition ${
                      isEditMode
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {isEditMode ? 'Cancel' : 'Edit'}
                  </button>
                </div>

                {/* Filters - Responsive */}
                <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button
                      onClick={() => setFilterType('all')}
                      className={`px-4 py-2 rounded-lg transition ${
                        filterType === 'all'
                          ? 'bg-indigo-600 text-white'
                          : darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilterType('favorites')}
                      className={`px-4 py-2 rounded-lg transition ${
                        filterType === 'favorites'
                          ? 'bg-indigo-600 text-white'
                          : darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Favorites
                    </button>
                    <button
                      onClick={() => setFilterType('unread')}
                      className={`px-4 py-2 rounded-lg transition ${
                        filterType === 'unread'
                          ? 'bg-indigo-600 text-white'
                          : darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Unread
                    </button>
                    <button
                      onClick={() => setFilterType('today')}
                      className={`px-4 py-2 rounded-lg transition ${
                        filterType === 'today'
                          ? 'bg-indigo-600 text-white'
                          : darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Today
                    </button>
                  </div>
                </div>

                {isEditMode && selectedNotifications.length > 0 && (
                  <div className={`${darkMode ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-200'} rounded-xl p-4 border flex items-center justify-between`}>
                    <span className={`${darkMode ? 'text-red-300' : 'text-red-700'}`}>
                      {selectedNotifications.length} notification(s) selected
                    </span>
                    <button
                      onClick={handleDeleteSelected}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
                    >
                      Delete Selected
                    </button>
                  </div>
                )}

                {/* Notifications List - Full width */}
                <div className="space-y-4">
                  {getFilteredNotifications().map(notif => (
                    <div
                      key={notif.id}
                      className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm hover:shadow-md transition ${
                        !notif.isRead ? 'border-l-4 border-l-indigo-600' : ''
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {isEditMode && (
                          <input
                            type="checkbox"
                            checked={selectedNotifications.includes(notif.id)}
                            onChange={() => handleSelectNotification(notif.id)}
                            className="mt-1 w-5 h-5 rounded border-gray-300"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2 gap-4">
                            <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{notif.dashboard}</h3>
                            <button
                              onClick={() => toggleFavorite(notif.id)}
                              className={`flex-shrink-0 ${notif.isFavorite ? 'text-yellow-500' : darkMode ? 'text-gray-500' : 'text-gray-400'}`}
                            >
                              <Star className={`w-5 h-5 ${notif.isFavorite ? 'fill-current' : ''}`} />
                            </button>
                          </div>
                          <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{notif.home}</p>
                          <p className={`text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{notif.task}</p>
                          <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{notif.notification}</p>
                          <div className="flex flex-wrap items-center gap-3 mt-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              notif.settings.includes('High') ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                              'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                            }`}>
                              {notif.settings}
                            </span>
                            <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                              {notif.date.toLocaleDateString()}
                            </span>
                            {!notif.isRead && !isEditMode && (
                              <button
                                onClick={() => markAsRead(notif.id)}
                                className="text-xs text-indigo-600 hover:text-indigo-700"
                              >
                                Mark as read
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Settings</h2>

                {/* Profile Section - Full width */}
                <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                  <h3 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Profile Settings</h3>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
                        {profilePicture ? (
                          <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-12 h-12 text-white" />
                        )}
                      </div>
                      <label className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProfilePictureChange}
                          className="hidden"
                        />
                        <Plus className="w-4 h-4 text-white" />
                      </label>
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>John Doe</p>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>john.doe@company.com</p>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Employee ID: EMP001</p>
                    </div>
                  </div>
                </div>

                {/* Account Settings - Responsive Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Change Password */}
                  <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                    <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Change Password</h3>
                    {!showChangePassword ? (
                      <button
                        onClick={() => setShowChangePassword(true)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
                      >
                        Change Password
                      </button>
                    ) : (
                      <form onSubmit={handleChangePassword} className="space-y-4">
                        <input
                          type="password"
                          placeholder="Current Password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
                          required
                        />
                        <input
                          type="password"
                          placeholder="New Password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
                          required
                        />
                        <input
                          type="password"
                          placeholder="Confirm New Password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
                          required
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowChangePassword(false);
                              setCurrentPassword('');
                              setNewPassword('');
                              setConfirmPassword('');
                            }}
                            className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} px-4 py-2 rounded-lg transition`}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Contact Admin */}
                  <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                    <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Contact Admin</h3>
                    {!showContactAdmin ? (
                      <button
                        onClick={() => setShowContactAdmin(true)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
                      >
                        Send Message
                      </button>
                    ) : (
                      <form onSubmit={handleContactAdmin} className="space-y-4">
                        <textarea
                          placeholder="Type your message to the admin..."
                          value={adminMessage}
                          onChange={(e) => setAdminMessage(e.target.value)}
                          className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
                          rows="4"
                          required
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
                          >
                            Send
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowContactAdmin(false);
                              setAdminMessage('');
                            }}
                            className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} px-4 py-2 rounded-lg transition`}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>

                {/* Appearance - Full width */}
                <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl p-6 border shadow-sm`}>
                  <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Appearance</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-800'}`}>Dark Mode</p>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Switch between light and dark theme</p>
                    </div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className={`relative w-14 h-7 rounded-full transition ${darkMode ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <span
                        className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition transform ${darkMode ? 'translate-x-7' : 'translate-x-0'}`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {/* Add Task Modal */}
      {showAddTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 w-full max-w-md shadow-2xl`}>
            <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Add New Task</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Task Name"
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
              />
              <textarea
                placeholder="Task Details"
                value={newTaskDetails}
                onChange={(e) => setNewTaskDetails(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
                rows="3"
              />
              <div className="flex gap-3">
                <button
                  onClick={addTask}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
                >
                  Add Task
                </button>
                <button
                  onClick={() => {
                    setShowAddTask(false);
                    setNewTaskName('');
                    setNewTaskDetails('');
                  }}
                  className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} px-4 py-2 rounded-lg transition`}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {showEditTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 w-full max-w-md shadow-2xl`}>
            <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Edit Task</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Task Name"
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
              />
              <textarea
                placeholder="Task Details"
                value={newTaskDetails}
                onChange={(e) => setNewTaskDetails(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
                rows="3"
              />
              <div className="flex gap-3">
                <button
                  onClick={saveEditTask}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => {
                    setShowEditTask(false);
                    setEditingTask(null);
                    setNewTaskName('');
                    setNewTaskDetails('');
                  }}
                  className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} px-4 py-2 rounded-lg transition`}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comment Modal */}
      {showCommentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 w-full max-w-md shadow-2xl`}>
            <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Add Comment</h3>
            <textarea
              placeholder="Enter your comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
              rows="4"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={saveComment}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
              >
                Save Comment
              </button>
              <button
                onClick={() => {
                  setShowCommentModal(false);
                  setCommentingTask(null);
                  setComment('');
                }}
                className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} px-4 py-2 rounded-lg transition`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Confirmation Modal */}
      {showStartConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 w-full max-w-md shadow-2xl`}>
            <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Start Your Day</h3>
            <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Enter your arrival time to start tracking your work day.
            </p>
            
            {/* Arrival Time Input */}
            <div className="mb-6">
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Arrival Time (Today Only)
              </label>
              <input
                type="time"
                value={inputArrivalTime}
                onChange={(e) => setInputArrivalTime(e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border text-lg font-mono ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-indigo-500' 
                    : 'bg-white border-gray-300 text-gray-800 focus:border-indigo-500'
                } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                required
              />
              <p className={`text-xs mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                💡 You can only record attendance for today. The timer will continue running even if you reload the page. Everything automatically resets at 12:00 AM.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={confirmStartTimer}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg transition font-medium"
              >
                Start Timer
              </button>
              <button
                onClick={() => {
                  setShowStartConfirm(false);
                  setInputArrivalTime('');
                }}
                className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} px-4 py-3 rounded-lg transition`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* End Day Confirmation Modal */}
      {showEndDayConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 w-full max-w-md shadow-2xl`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                <Square className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>End Your Work Day?</h3>
            </div>
            
            <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Are you sure you want to end your work day? Once you end the day, you <strong>cannot start the timer again today</strong>.
            </p>

            <div className={`p-4 rounded-lg mb-6 ${darkMode ? 'bg-yellow-900/20 border border-yellow-700' : 'bg-yellow-50 border border-yellow-200'}`}>
              <div className="flex items-start gap-2">
                <span className="text-xl">⚠️</span>
                <div>
                  <p className={`text-sm font-semibold ${darkMode ? 'text-yellow-300' : 'text-yellow-800'}`}>
                    Important Notice
                  </p>
                  <p className={`text-xs mt-1 ${darkMode ? 'text-yellow-400' : 'text-yellow-700'}`}>
                    Your attendance will be recorded and you will need to wait until tomorrow to start a new work session.
                  </p>
                </div>
              </div>
            </div>

            {/* Summary of current session */}
            <div className={`p-4 rounded-lg mb-6 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Today's Session Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Time:</span>
                  <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{formatTime(elapsedSeconds)}</span>
                </div>
                {pauseEvents.length > 0 && (
                  <>
                    <div className="flex justify-between">
                      <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Pause Time:</span>
                      <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>{formatTime(totalPauseSeconds)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Net Work Time:</span>
                      <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>{formatTime(elapsedSeconds - totalPauseSeconds)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={confirmEndDay}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg transition font-medium"
              >
                Yes, End Day
              </button>
              <button
                onClick={() => setShowEndDayConfirm(false)}
                className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} px-4 py-3 rounded-lg transition`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Historical Tasks Modal */}
      {showHistoricalTasks && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowHistoricalTasks(false);
              setHistoricalTasksByDate([]);
            }
          }}
        >
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl w-full max-w-4xl flex flex-col shadow-2xl`} style={{ height: '90vh' }}>
            {/* Fixed Header */}
            <div className={`flex items-center justify-between p-6 border-b flex-shrink-0 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div>
                <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Task History</h3>
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Press ESC or click outside to close
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={loadAllHistoricalTasks}
                  className={`p-2 rounded-lg transition ${darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  title="Refresh History"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                <button 
                  onClick={() => { setShowHistoricalTasks(false); setHistoricalTasksByDate([]); }} 
                  className={`p-2 rounded-lg transition font-bold ${darkMode ? 'text-gray-300 hover:text-white hover:bg-red-600' : 'text-gray-500 hover:text-white hover:bg-red-500'}`}
                  title="Close (ESC)"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div 
              className="overflow-y-auto flex-1 min-h-0 scrollbar-custom"
              style={{ 
                scrollBehavior: 'smooth'
              }}
            >
              <div className="p-6">
              {/* Scroll Hint */}
              {historicalTasksByDate.length > 2 && (
                <div className={`mb-4 p-3 rounded-lg border-l-4 border-blue-500 ${darkMode ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
                  <p className={`text-sm ${darkMode ? 'text-blue-300' : 'text-blue-800'}`}>
                    📜 <strong>Tip:</strong> Scroll down to see all your task history
                  </p>
                </div>
              )}

            {historicalTasksByDate.length > 0 ? (
              <div className="space-y-6">
                {/* Summary Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className={`p-4 rounded-lg ${darkMode ? 'bg-green-900/20 border border-green-700' : 'bg-green-50 border border-green-200'}`}>
                    <p className={`text-sm font-medium ${darkMode ? 'text-green-400' : 'text-green-700'}`}>Completed Tasks</p>
                    <p className={`text-2xl font-bold ${darkMode ? 'text-green-300' : 'text-green-800'}`}>
                      {historicalTasksByDate.reduce((sum, day) => sum + day.tasks.filter(t => t.status === 'completed').length, 0)}
                    </p>
                  </div>
                  <div className={`p-4 rounded-lg ${darkMode ? 'bg-red-900/20 border border-red-700' : 'bg-red-50 border border-red-200'}`}>
                    <p className={`text-sm font-medium ${darkMode ? 'text-red-400' : 'text-red-700'}`}>Uncompleted Tasks</p>
                    <p className={`text-2xl font-bold ${darkMode ? 'text-red-300' : 'text-red-800'}`}>
                      {historicalTasksByDate.reduce((sum, day) => sum + day.tasks.filter(t => t.status === 'uncompleted').length, 0)}
                    </p>
                  </div>
                  <div className={`p-4 rounded-lg ${darkMode ? 'bg-indigo-900/20 border border-indigo-700' : 'bg-indigo-50 border border-indigo-200'}`}>
                    <p className={`text-sm font-medium ${darkMode ? 'text-indigo-400' : 'text-indigo-700'}`}>Total Days</p>
                    <p className={`text-2xl font-bold ${darkMode ? 'text-indigo-300' : 'text-indigo-800'}`}>
                      {historicalTasksByDate.length}
                    </p>
                  </div>
                </div>

                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Showing all completed and uncompleted tasks organized by date
                </p>
                {historicalTasksByDate.map((dayData, index) => (
                  <div key={index} className={`p-5 rounded-lg border ${dayData.isToday ? 'border-indigo-500 border-2' : ''} ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <h4 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                          📅 {dayData.date}
                        </h4>
                        {dayData.isToday && (
                          <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full">
                            TODAY
                          </span>
                        )}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${darkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                        {dayData.tasks.length} task{dayData.tasks.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {dayData.tasks.map(task => (
                        <div key={task.id} className={`${darkMode ? 'bg-gray-600' : 'bg-white'} p-4 rounded-lg`}>
                          <div className="flex items-start gap-3">
                            <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${getIndicatorColor(task.status, false)}`}></div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2 flex-wrap">
                                <h5 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{task.name}</h5>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                                  task.status === 'completed' ? 'bg-green-100 text-green-800' : 
                                  task.status === 'uncompleted' ? 'bg-red-100 text-red-800' : 
                                  task.status === 'paused' ? 'bg-yellow-100 text-yellow-800' : 
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                                </span>
                              </div>
                              <p className={`text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{task.details}</p>
                              <div className="flex items-center gap-4">
                                <p className={`text-sm font-mono font-semibold ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                                  ⏱️ {formatTime(task.timer || 0)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`text-center py-12 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <Clock className={`w-16 h-16 mx-auto mb-4 ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} />
                <p className="text-lg font-semibold mb-2">No Task History Found</p>
                <p className="text-sm">Complete or mark tasks as uncompleted to see them in history</p>
              </div>
            )}
            </div>
            </div>

            {/* Fixed Footer with Close Button */}
            <div className={`flex items-center justify-center gap-3 p-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex-shrink-0`}>
              <button 
                onClick={() => { setShowHistoricalTasks(false); setHistoricalTasksByDate([]); }}
                className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium flex items-center gap-2 shadow-lg"
              >
                <X className="w-5 h-5" />
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Attendance History Modal */}
      {showAttendanceHistory && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowAttendanceHistory(false);
            }
          }}
        >
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl w-full max-w-5xl flex flex-col shadow-2xl`} style={{ height: '90vh' }}>
            {/* Fixed Header */}
            <div className={`flex items-center justify-between p-6 border-b flex-shrink-0 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div>
                <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Attendance History</h3>
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Complete attendance records with pause tracking
                </p>
              </div>
              <button 
                onClick={() => setShowAttendanceHistory(false)} 
                className={`p-2 rounded-lg transition font-bold ${darkMode ? 'text-gray-300 hover:text-white hover:bg-red-600' : 'text-gray-500 hover:text-white hover:bg-red-500'}`}
                title="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto flex-1 min-h-0">
              <div className="p-6">
                {attendanceLogs.length > 0 ? (
                  <div className="space-y-6">
                    {/* Summary Statistics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className={`p-4 rounded-lg ${darkMode ? 'bg-indigo-900/20 border border-indigo-700' : 'bg-indigo-50 border border-indigo-200'}`}>
                        <p className={`text-sm font-medium ${darkMode ? 'text-indigo-400' : 'text-indigo-700'}`}>Total Days</p>
                        <p className={`text-2xl font-bold ${darkMode ? 'text-indigo-300' : 'text-indigo-800'}`}>
                          {attendanceLogs.length}
                        </p>
                      </div>
                      <div className={`p-4 rounded-lg ${darkMode ? 'bg-green-900/20 border border-green-700' : 'bg-green-50 border border-green-200'}`}>
                        <p className={`text-sm font-medium ${darkMode ? 'text-green-400' : 'text-green-700'}`}>Total Work Hours</p>
                        <p className={`text-2xl font-bold ${darkMode ? 'text-green-300' : 'text-green-800'}`}>
                          {formatTime(attendanceLogs.reduce((sum, log) => sum + (log.netWorkTimeSeconds || log.totalTimeSeconds || 0), 0))}
                        </p>
                      </div>
                      <div className={`p-4 rounded-lg ${darkMode ? 'bg-yellow-900/20 border border-yellow-700' : 'bg-yellow-50 border border-yellow-200'}`}>
                        <p className={`text-sm font-medium ${darkMode ? 'text-yellow-400' : 'text-yellow-700'}`}>Total Pauses</p>
                        <p className={`text-2xl font-bold ${darkMode ? 'text-yellow-300' : 'text-yellow-800'}`}>
                          {attendanceLogs.reduce((sum, log) => sum + (log.pauseCount || 0), 0)}
                        </p>
                      </div>
                      <div className={`p-4 rounded-lg ${darkMode ? 'bg-purple-900/20 border border-purple-700' : 'bg-purple-50 border border-purple-200'}`}>
                        <p className={`text-sm font-medium ${darkMode ? 'text-purple-400' : 'text-purple-700'}`}>Total Pause Time</p>
                        <p className={`text-2xl font-bold ${darkMode ? 'text-purple-300' : 'text-purple-800'}`}>
                          {formatTime(attendanceLogs.reduce((sum, log) => sum + (log.pauseTimeSeconds || 0), 0))}
                        </p>
                      </div>
                    </div>

                    {/* Attendance Logs */}
                    {[...attendanceLogs].reverse().map((log, index) => {
                      const logDate = new Date(log.date);
                      const isToday = log.date === new Date().toISOString().split('T')[0];
                      
                      return (
                        <div key={index} className={`p-6 rounded-lg border ${isToday ? 'border-indigo-500 border-2' : ''} ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                          {/* Date Header */}
                          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                            <div className="flex items-center gap-3">
                              <h4 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                📅 {logDate.toLocaleDateString('en-US', { 
                                  weekday: 'short', 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric' 
                                })}
                              </h4>
                              {isToday && (
                                <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full">
                                  TODAY
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Time Summary */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-600' : 'bg-white'}`}>
                              <p className={`text-xs font-medium mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Arrival Time</p>
                              <p className={`text-lg font-bold font-mono ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                                {log.arrival}
                              </p>
                            </div>
                            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-600' : 'bg-white'}`}>
                              <p className={`text-xs font-medium mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Departure Time</p>
                              <p className={`text-lg font-bold font-mono ${darkMode ? 'text-red-400' : 'text-red-600'}`}>
                                {log.departure}
                              </p>
                            </div>
                            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-600' : 'bg-white'}`}>
                              <p className={`text-xs font-medium mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Time</p>
                              <p className={`text-lg font-bold font-mono ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                                {log.totalTime}
                              </p>
                            </div>
                            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-600' : 'bg-white'}`}>
                              <p className={`text-xs font-medium mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Net Work Time</p>
                              <p className={`text-lg font-bold font-mono ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                                {log.netWorkTime || log.totalTime}
                              </p>
                            </div>
                          </div>

                          {/* Pause Events */}
                          {log.pauseEvents && log.pauseEvents.length > 0 && (
                            <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-600' : 'bg-white'}`}>
                              <div className="flex items-center gap-2 mb-3">
                                <Pause className={`w-4 h-4 ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`} />
                                <h5 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                  Pause History ({log.pauseEvents.length} pause{log.pauseEvents.length !== 1 ? 's' : ''})
                                </h5>
                                <span className={`ml-auto text-xs font-mono ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>
                                  Total: {log.pauseTime}
                                </span>
                              </div>
                              <div className="space-y-2">
                                {log.pauseEvents.map((pause, pIndex) => (
                                  <div key={pIndex} className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} flex items-center justify-between`}>
                                    <div className="flex items-center gap-3">
                                      <span className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
                                        #{pIndex + 1}
                                      </span>
                                      <div>
                                        <p className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                          {pause.pausedAt} → {pause.resumedAt}
                                        </p>
                                      </div>
                                    </div>
                                    <span className={`text-sm font-mono font-semibold ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>
                                      {formatTime(pause.duration)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className={`text-center py-12 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    <Clock className={`w-16 h-16 mx-auto mb-4 ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} />
                    <p className="text-lg font-semibold mb-2">No Attendance Records Found</p>
                    <p className="text-sm">Start your work day and complete it to see attendance history</p>
                  </div>
                )}
              </div>
            </div>

            {/* Fixed Footer */}
            <div className={`flex items-center justify-center gap-3 p-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex-shrink-0`}>
              <button 
                onClick={() => setShowAttendanceHistory(false)}
                className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium flex items-center gap-2 shadow-lg"
              >
                <X className="w-5 h-5" />
                Close History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}