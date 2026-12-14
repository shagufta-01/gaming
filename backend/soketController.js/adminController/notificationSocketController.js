const Notification = require('../../schema/notification');
const User = require('../../schema/user');
const { responseCb } = require('../../utils/commonService');

exports.sendNotification = (socket, io, liveUsers) => {
    if (socket.listenerCount('sendNotification') > 0) {
        return;
    }
    socket.on('sendNotification', async ({userIds, title, body}) => {
        try {
            let users = [];
            if (userIds.length === 0) {
                users = await User.find();
            } else {
                users = await User.find({ _id: { $in: userIds } });
            }
            for (const user of users) {
                const create = new Notification({
                    user: user._id,
                    title: title,
                    body: body
                });
                const data = await create.save();
                const newData = await Notification.find({user:user._id});
                const socketId = liveUsers.get(user._id.toString());
                if (socketId) {
                    io.to(socketId).emit("setReciveNotification", responseCb(true, 'success', newData));
                }
            }
        } catch (error) {
            console.error('Error sending notification:', error);
        }
    });
};

exports.sendNotificationToAll = (socket, io, liveUsers) => {
  if (socket.listenerCount("sendNotificationToAll") > 0) {
    return;
  }

  socket.on("sendNotificationToAll", async ({ title, body }) => {
      console.error('all hit')
    try {
      // ✅ 1. Get all users
      const users = await User.find({}, { _id: 1 });

      // ✅ 2. Prepare bulk insert
      const notifications = users.map((user) => ({
        user: user._id,
        title,
        body,
      }));

      // ✅ 3. Insert all
      await Notification.insertMany(notifications);

      // ✅ 4. Send updated notification list to ONLINE users
      for (const [userId, socketId] of liveUsers.entries()) {
        const newData = await Notification.find({ user: userId }).sort({ createdAt: -1 });

        io.emit(
          "setReciveNotification",
          responseCb(true, "success", newData)
        );
      }

    } catch (error) {
      console.error("Error sending notification to all:", error);
    }
  });
};

exports.reciveNotification = (socket, io, liveUsers) => {
    if (socket.listenerCount('reciveNotification') > 0) {
        return;
    }
    socket.on('reciveNotification', async (userId) => {
        try {
            const socketId = liveUsers.get(userId)
            const notify = await Notification.find({user:userId}).sort({createdAt : -1});

            if(!notify){
                socketId && io.to(socketId).emit('setReciveNotification',responseCb(false,'No user Found',null));
                return; 
            }
            socketId && io.to(socketId).emit('setReciveNotification',responseCb(true,'success',notify))
        } catch (error) {
            console.error('Error sending notification:', error);
        }
    });
};

exports.readNotification = (socket, io, liveUsers) => {
    if (socket.listenerCount('readNotification') > 0) {
        return;
    }

    socket.on('readNotification', async (userId) => {
        const socketId = liveUsers.get(userId);
        try {
            const result = await Notification.updateMany({ user: userId, isRead: false }, { $set: { isRead: true } });
            if (result.nModified === 0) {
                socketId && io.to(socketId).emit("setReadNotification", responseCb(false, "No unread notifications found", null));
                return;
            }
            socketId && io.to(socketId).emit("setReadNotification", responseCb(true, "Success", result));
        } catch (error) {
            console.error('Error updating notifications:', error);
            socketId && io.to(socketId).emit("setReadNotification", responseCb(false, "Error updating notifications", null));
        }
    });
};

