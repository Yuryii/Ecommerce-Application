using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.DTOs.UserDTOs;
using API.Entities;
using API.Entities.EntitiesUser;
using API.Helpers;
using API.Interfaces;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public class MessageRepository : IMessageRepository
    {
        private readonly DataContext _context;
        private readonly IMapper _mapper;

        public MessageRepository(DataContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public void AddGroup(Group group)
        {
            _context.Groups.Add(group);
        }

        public void AddMessage(Message message)
        {
            _context.Messages.Add(message);
        }

        public void DeleteMessage(Message message)
        {
            _context.Messages.Remove(message);
        }

        public async Task<Connection> GetConnection(string connectionId)
        {
            return await _context.Connections.FindAsync(connectionId);
        }

        public async Task<Group> GetGroupForConnection(string connectionId)
        {
            return await _context.Groups
                .Include(c => c.Connections)
                .Where(c => c.Connections.Any(x => x.ConnectionId == connectionId))
                .FirstOrDefaultAsync();
        }

        public async Task<Message> GetMessage(int id)
        {
            return await _context.Messages.FindAsync(id);
        }

        public async Task<Group> GetMessageGroup(string groupName)
        {
            return await _context.Groups
                .Include(c => c.Connections)
                .FirstOrDefaultAsync(x => x.Name == groupName);
        }

        public async Task<PageList<MessageDTO>> GetMessagesForUser(MessageParams messageParams)
        {
            var query = _context.Messages
                .OrderByDescending(x => x.MessageSent)
                .AsQueryable();
            query = messageParams.Container switch
            {
                "Inbox" => query.Where(u => u.RecipientUserName == messageParams.UserName && u.RecipientDeleted == false),
                "Outbox" => query.Where(u => u.SenderUserName == messageParams.UserName && u.SenderDeleted == false),
                _ => query.Where(u => u.RecipientUserName == messageParams.UserName && u.RecipientDeleted && !u.DateRead.HasValue)
            };

            var messages = query.ProjectTo<MessageDTO>(_mapper.ConfigurationProvider);

            return await PageList<MessageDTO>.CreateAsync(messages, messageParams.PageNumber, messageParams.PageSize);
        }

        public async Task<IEnumerable<MessageDTO>> GetMessageThread(string currentUserName, string RecipientUserName)
        {
            var query = _context.Messages
                .Where(
                    m => m.RecipientUserName == currentUserName && 
                    m.RecipientDeleted == false &&
                    m.SenderUserName == RecipientUserName ||
                    m.RecipientUserName == RecipientUserName && 
                    m.SenderDeleted == false &&
                    m.SenderUserName == currentUserName
                )
                .OrderBy(m => m.MessageSent)
                .AsQueryable();
            
            var unreadMessages = query.Where(m => !m.DateRead.HasValue 
                && m.RecipientUserName == currentUserName).ToList();
            if(unreadMessages.Any())
            {
                foreach(var message in unreadMessages)
                {
                    message.DateRead = DateTime.UtcNow;
                }
            }

            return await query.ProjectTo<MessageDTO>(_mapper.ConfigurationProvider).ToListAsync();
        }

        public void RemoveConnection(Connection connection)
        {
            _context.Connections.Remove(connection);
        }

        public async Task<PageList<MemberDetailWithLastMessageDTO>> GetUserMemberMessages(int UserId)
        {
            var query = _context.Users
                .Where(u => u.MessageSent.Any(m => m.RecipientId == UserId) || 
                            u.MessageReceived.Any(m => m.SenderId == UserId))
                .Select(member => new MemberDetailWithLastMessageDTO
                {
                    Id = member.Id,
                    UserName = member.UserName,
                    FirstName = member.FirstName,
                    LastName = member.LastName,
                    PhotoUrl = member.PhotoUrl,
                    LastMessage = _context.Messages
                        .Where(m => (m.RecipientId == member.Id && m.SenderId == UserId) || (m.RecipientId == UserId && m.SenderId == member.Id))
                        .OrderByDescending(m => m.MessageSent)
                        .Select(m => m.Content) // Assuming LastMessage is a string and you want the message content
                        .FirstOrDefault()
                });

            return await PageList<MemberDetailWithLastMessageDTO>.CreateAsync(query, 1, 10); // Adjust PageNumber and PageSize as needed
        }
    }
}