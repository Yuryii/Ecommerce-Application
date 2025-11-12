using System.Collections.Generic;
using System.Threading.Tasks;
using API.DTOs;
using API.DTOs.UserDTOs;
using API.Entities;
using API.Entities.EntitiesUser;
using API.Helpers;

namespace API.Interfaces
{
    public interface IMessageRepository
    {
        void AddMessage(Message message);
        void DeleteMessage(Message message);
        Task<Message> GetMessage(int id);
        Task<PageList<MessageDTO>> GetMessagesForUser(MessageParams messageParams);
        Task<IEnumerable<MessageDTO>> GetMessageThread(string currentUserName, string RecipientUserName);
        void AddGroup(Group group);
        void RemoveConnection(Connection connection);
        Task<Connection> GetConnection(string connectionId);
        Task<Group> GetMessageGroup(string groupName);
        Task<Group> GetGroupForConnection(string connectionId);
        Task<PageList<MemberDetailWithLastMessageDTO>> GetUserMemberMessages(int UserId);
        
    }
}