document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('messageForm');
    const namaInput = document.getElementById('nama');
    const pesanTextarea = document.getElementById('pesan');
    const charCount = document.getElementById('charCount');
    const notification = document.getElementById('notification');
    const submitBtn = form.querySelector('.btn-submit');

    // Character counter
    pesanTextarea.addEventListener('input', function() {
        const length = this.value.length;
        charCount.textContent = length;
        
        if (length > 450) {
            charCount.style.color = '#e74c3c';
        } else if (length > 400) {
            charCount.style.color = '#f39c12';
        } else {
            charCount.style.color = '#999';
        }
    });

    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const nama = namaInput.value.trim();
        const pesan = pesanTextarea.value.trim();
        
        // Validation
        if (!pesan) {
            showNotification('Pesan tidak boleh kosong! 📝', 'error');
            return;
        }
        
        if (pesan.length < 5) {
            showNotification('Pesan terlalu pendek! Minimal 5 karakter. ✍️', 'error');
            return;
        }
        
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn-text">Mengirim...</span> <span class="btn-icon">⏳</span>';
        showNotification('Mengirim pesan... 📤', 'loading');
        
        // Prepare form data
        const formData = new FormData();
        formData.append('nama', nama || 'Anonim');
        formData.append('pesan', pesan);
        
        try {
            // Send to PHP
            const response = await fetch('kirim.php', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                showNotification('Pesan berhasil dikirim! 🎉✨', 'success');
                
                // Reset form
                form.reset();
                charCount.textContent = '0';
                
                // Add confetti effect
                createConfetti();
            } else {
                showNotification(result.message || 'Gagal mengirim pesan. Coba lagi! 😢', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('Terjadi kesalahan. Pastikan file kirim.php tersedia! ⚠️', 'error');
        } finally {
            // Re-enable button
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span class="btn-text">Kirim Pesan</span> <span class="btn-icon">🚀</span>';
        }
    });

    // Show notification function
    function showNotification(message, type) {
        notification.textContent = message;
        notification.className = 'notification ' + type;
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            notification.style.display = 'none';
        }, 5000);
    }

    // Confetti effect
    function createConfetti() {
        const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.style.opacity = '1';
            confetti.style.borderRadius = '50%';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            
            document.body.appendChild(confetti);
            
            const duration = Math.random() * 3 + 2;
            const xMovement = (Math.random() - 0.5) * 200;
            
            confetti.animate([
                { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: 1 },
                { transform: `translateY(${window.innerHeight}px) translateX(${xMovement}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
            ], {
                duration: duration * 1000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });
            
            setTimeout(() => {
                confetti.remove();
            }, duration * 1000);
        }
    }

    // Add floating animation to form elements
    const formGroups = document.querySelectorAll('.form-group');
    formGroups.forEach((group, index) => {
        group.style.animation = `fadeInUp 0.6s ease-out ${index * 0.1}s both`;
    });
});
